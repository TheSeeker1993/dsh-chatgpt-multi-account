import { spawn } from 'node:child_process'
import { constants } from 'node:fs'
import { access, mkdtemp, open, readFile, realpath, rm, truncate } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { delimiter, isAbsolute, join, relative, sep } from 'node:path'

export const MAX_AUDIO_BYTES = 100 * 1024 * 1024
export const MAX_VIDEO_BYTES = 512 * 1024 * 1024
export const MAX_SECONDS = 1200
export const MAX_AUDIO_SECONDS = MAX_SECONDS * 2
export const MAX_FRAMES = 20
const WAV_SECONDS = 120
const AAC_LIMIT = 16 * 1024 * 1024
const PCM_RATE = 16000 * 2
const MAX_PIXELS = 4096 * 2304
const JPEG_LIMIT = 768 * 1024
const WINDOWS = process.platform === 'win32'
const CODECS = 'pcm_u8,pcm_s16le,pcm_s24le,pcm_s32le,pcm_f32le,pcm_f64le,pcm_alaw,pcm_mulaw,mp3,mp3float,vorbis,opus,flac,aac,alac,h264,hevc,vp8,vp9,av1,libdav1d,mpeg4,mjpeg'
const messages = {
  MEDIA_ABORTED: 'Обработка медиа отменена.',
  MEDIA_TIMEOUT: 'Превышено время обработки медиа. Попробуйте более короткий файл.',
  MEDIA_UNAVAILABLE: 'Не удалось прочитать или проверить вложение. Прикрепите файл заново.',
  MEDIA_TOO_LARGE: 'Максимальный размер аудиофайла — 100 МиБ, видео — 512 МиБ.',
  MEDIA_TOO_LONG: 'Максимальная длительность аудио — 40 минут, видео — 20 минут.',
  MEDIA_GEOMETRY: 'Недопустимый размер видео. Максимум 4096 пикселей по стороне и 4096 × 2304 пикселей по площади.',
  MEDIA_LIMIT: 'Слишком сложная запись. Уменьшите разрешение или частоту кадров.',
  MEDIA_TOOLS_UNAVAILABLE: 'Для обработки медиа нужны FFmpeg и FFprobe с поддержкой протокола fd в PATH.',
  MEDIA_INVALID: 'Не удалось прочитать запись. Проверьте формат, кодек и целостность файла.',
  MEDIA_FAILED: 'Не удалось подготовить медиафайл.',
}
const error = code => Object.assign(new Error(messages[code]), { code })

// Never let an untrusted name or FFmpeg's automatic format detection select a playlist reader.
function demuxer(bytes, kind) {
  const magic = bytes.toString('latin1', 0, 4)
  const atom = bytes.toString('latin1', 4, 8)
  if (['ftyp', 'moov', 'mdat', 'wide', 'free', 'skip'].includes(atom)) return 'mov'
  if (kind === 'video' && bytes.readUInt32BE() === 0x1a45dfa3) return 'matroska'
  if (kind === 'audio') {
    if (['RIFF', 'RF64'].includes(magic) && bytes.toString('latin1', 8, 12) === 'WAVE') return 'wav'
    if (magic === 'OggS') return 'ogg'
    if (magic.startsWith('ID3') || (bytes.readUInt16BE() & 0xffe6) === 0xffe2) return 'mp3'
  }
  throw error('MEDIA_INVALID')
}

// Store only the prefix in RAM. The store verifies its digest on the final next(),
// so even an apparently complete file is not sent to FFmpeg before successful EOF.
async function saveInput(dir, source, kind, limit, signal) {
  const file = await open(join(dir, 'input'), 'wx', 0o600)
  try {
    if (Buffer.isBuffer(source)) {
      await file.writeFile(source, { signal })
      return demuxer(source, kind)
    }
    const header = Buffer.alloc(12)
    let total = 0, complete = false, iterator
    try { iterator = source[Symbol.asyncIterator]() } catch { throw error('MEDIA_UNAVAILABLE') }
    const stop = () => { void Promise.resolve().then(() => iterator.return?.()).catch(() => {}) }
    try {
      for (;;) {
        signal.throwIfAborted()
        let part
        try { part = await nextChunk(iterator, signal) } catch { throw error('MEDIA_UNAVAILABLE') }
        if (part.done) { complete = true; break }
        const chunk = part.value
        if (!(chunk instanceof Uint8Array) || !chunk.length) throw error('MEDIA_UNAVAILABLE')
        if (total + chunk.length > limit) throw error('MEDIA_TOO_LARGE')
        if (total < header.length) header.set(chunk.subarray(0, header.length - total), total)
        total += chunk.length
        await file.writeFile(chunk, { signal })
      }
    } finally { if (!complete) stop() }
    if (total < header.length) throw error('MEDIA_INVALID')
    return demuxer(header, kind)
  } finally { await file.close() }
}

async function nextChunk(iterator, signal) {
  // A stalled producer must not hold the temporary file open past the deadline.
  let abort
  const cancelled = new Promise((_, reject) => {
    abort = () => reject(signal.reason)
    signal.addEventListener('abort', abort, { once: true })
  })
  try { return await Promise.race([iterator.next(), cancelled]) }
  finally { signal.removeEventListener('abort', abort) }
}

// Windows searches the current directory even if PATH omits it. Resolve both executables
// ourselves, reject relative/network/project entries and don't pass the host environment on.
async function findTools() {
  const cwd = await realpath(process.cwd())
  const outside = path => {
    const rel = relative(cwd, path)
    return (rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) &&
      !path.split(sep).includes('node_modules') && (!WINDOWS || /^[a-z]:[\\/]/i.test(path))
  }
  const tools = {}
  for (const part of (process.env.PATH ?? '').split(delimiter)) {
    const dir = part.replace(/^"(.*)"$/, '$1')
    if (!isAbsolute(dir) || !outside(dir)) continue
    for (const name of ['ffmpeg', 'ffprobe']) {
      if (tools[name]) continue
      try {
        const path = await realpath(join(dir, name + (WINDOWS ? '.exe' : '')))
        if (!outside(path)) continue
        await access(path, constants.X_OK)
        tools[name] = path
      } catch { /* Continue with the next absolute PATH entry. */ }
    }
    if (tools.ffmpeg && tools.ffprobe) return tools
  }
  throw error('MEDIA_TOOLS_UNAVAILABLE')
}

// A *fresh* read-only regular descriptor on stdin allows seeking even with a trailing
// MP4 moov atom. Unlike pipe: or file: it cannot be redirected to a URL or another path.
async function execute(dir, exe, args, limit, overflow, signal, outputName, inputName = 'input') {
  const input = await open(join(dir, inputName), 'r')
  let output
  try {
    if (outputName) {
      output = await open(join(dir, outputName), 'wx', 0o600)
      // -fs stops writing only beyond our acceptance cap. Check the actual file
      // length after close; an output stopped at the guard can never be accepted.
      args = [...args, '-fs', String(limit + 1), '-fd', '1', 'fd:']
    }
    signal.throwIfAborted()
    const data = await new Promise((resolve, reject) => {
      const env = WINDOWS ? { SystemRoot: process.env.SystemRoot, WINDIR: process.env.WINDIR } : {}
      const child = spawn(exe, args, { stdio: [input.fd, output?.fd ?? 'pipe', 'pipe'], cwd: dir, env, windowsHide: true, shell: false })
      let total = 0, failure, diagnostic = false
      const chunks = []
      const stop = code => { failure ??= error(code); child.kill('SIGKILL') }
      const abort = () => stop('MEDIA_ABORTED')
      child.once('error', () => { failure ??= error('MEDIA_TOOLS_UNAVAILABLE') })
      child.stdout?.on('error', () => stop('MEDIA_FAILED'))
      child.stderr?.on('error', () => stop('MEDIA_FAILED'))
      child.stderr?.on('data', chunk => {
        diagnostic = true
        if (/Option (?:'?)fd(?:'?) not found|Unrecognized option 'fd'|Protocol not found/i.test(chunk.toString())) failure ??= error('MEDIA_TOOLS_UNAVAILABLE')
      })
      child.stdout?.on('data', chunk => {
        if (failure) return
        total += chunk.length
        if (total > limit) return stop(overflow)
        chunks.push(chunk)
      })
      child.once('close', code => {
        signal.removeEventListener('abort', abort)
        if (failure) reject(failure)
        else if (code !== 0 || diagnostic || (!output && !total)) reject(error('MEDIA_INVALID'))
        else resolve(output ? undefined : Buffer.concat(chunks, total))
      })
      signal.addEventListener('abort', abort, { once: true })
      if (signal.aborted) abort()
    })
    if (!output) return data
    const { size } = await output.stat()
    if (size > limit) throw error(overflow)
    if (!size) throw error('MEDIA_INVALID')
    return size
  } finally { await Promise.all([input.close(), output?.close()]) }
}

function seconds(value, maximum = MAX_SECONDS) {
  const n = Number(value)
  if (!Number.isFinite(n) || n < 0) throw error('MEDIA_INVALID')
  if (n > maximum) throw error('MEDIA_TOO_LONG')
  return n
}

function geometry({ width, height }) {
  if (!(width > 0 && height > 0 && width <= 4096 && height <= 4096 && width * height <= MAX_PIXELS)) throw error('MEDIA_GEOMETRY')
}

function wav(pcm) {
  const size = pcm.length
  const out = Buffer.alloc(44 + size)
  out.write('RIFF'); out.writeUInt32LE(36 + size, 4); out.write('WAVEfmt ', 8)
  out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22)
  out.writeUInt32LE(16000, 24); out.writeUInt32LE(PCM_RATE, 28)
  out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(size, 40)
  pcm.copy(out, 44)
  return out
}

// Measure decoded video, not just container duration. Selecting source frame numbers
// avoids fps duplication and keeps timestamps meaningful for variable-rate recordings.
function sample(frames, origin, declared) {
  if (!frames?.length) throw error('MEDIA_INVALID')
  if (frames.length > MAX_SECONDS * 120) throw error('MEDIA_LIMIT')
  // FFprobe emits timestamps with microsecond precision. Do not reject an exact
  // boundary (or add a spurious frame) due to floating-point addition.
  const timestamp = n => seconds(Math.round(n * 1e6) / 1e6)
  let end = 0, previous = 0
  const times = frames.map(frame => {
    geometry(frame)
    const t = timestamp(Number(frame.best_effort_timestamp_time) - origin)
    if (t < previous || frame.width !== frames[0].width || frame.height !== frames[0].height) throw error('MEDIA_INVALID')
    end = Math.max(end, timestamp(t + Number(frame.duration_time ?? frame.pkt_duration_time ?? 0)))
    previous = t
    return t
  })
  if (end === previous) end = Math.max(declared, timestamp(previous + (times.length > 1 ? previous - times.at(-2) : 0)))
  if (!(end > previous)) throw error('MEDIA_INVALID')
  const duration = timestamp(end - times[0])
  const count = Math.min(MAX_FRAMES, times.length, Math.ceil(duration), 6 + Math.floor(duration / 60))
  const indices = new Set()
  for (let i = 0; i < count; i++) {
    if (count > 1 && i === 0) { indices.add(0); continue }
    if (count > 1 && i === count - 1) { indices.add(times.length - 1); continue }
    const target = times[0] + duration * (count === 1 ? 0.5 : i / (count - 1))
    indices.add(times.findLastIndex(t => t <= target))
  }
  return { end, times, indices: [...indices] }
}

function splitFrames(data, indices, times) {
  let start = 0
  const frames = indices.map(index => {
    const end = data.indexOf(Buffer.from([0xff, 0xd9]), start) + 2
    if (end <= start + 4 || data.readUInt16BE(start) !== 0xffd8) throw error('MEDIA_INVALID')
    if (end - start > JPEG_LIMIT) throw error('MEDIA_LIMIT')
    const jpeg = data.subarray(start, end)
    start = end
    return { seconds: times[index], jpeg }
  })
  if (start !== data.length) throw error('MEDIA_INVALID')
  return frames
}

async function prepareAudio(dir, tools, input, audio, origin, format, maximum, signal) {
  const delay = Math.round(seconds(Number(audio.start_time ?? 0) - origin) * 16000)
  // Some decoders emit the final AAC packet in full even when the MP4 sample
  // table marks it shorter. Allow only the remainder of that one 1024-sample
  // packet (plus resampling roundoff), never arbitrary excess PCM or a -t cut.
  const aac = format === 'mov' && audio.codec_name === 'aac' && Number(audio.duration) > 0
  const padding = aac ? Math.ceil(1024 * 16000 / audio.sample_rate) + 1 : 0
  const pcmPath = join(dir, 'pcm')
  const size = await execute(dir, tools.ffmpeg, ['-nostdin', '-xerror', '-filter_threads', '1', ...input,
    '-map', `0:${audio.index}`, '-map_metadata', '-1', '-map_chapters', '-1', '-threads', '1',
    '-af', `aresample=16000,adelay=${delay}S:all=1`, '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', '-f', 's16le'],
    PCM_RATE * maximum + padding * 2, 'MEDIA_TOO_LONG', signal, 'pcm')
  if (size % 2 || size < delay * 2 + 400) throw error('MEDIA_INVALID')
  let samples = size / 2
  if (aac) {
    const expected = delay + Math.round(16000 * Number(audio.duration))
    if (samples > expected && samples - expected <= padding) {
      await truncate(pcmPath, expected * 2)
      samples = expected
    }
  }
  const duration = seconds(samples / 16000, maximum)
  if (samples < delay + 200) throw error('MEDIA_INVALID')
  if (duration <= WAV_SECONDS) return { duration, audioMime: 'audio/wav', audio: wav(await readFile(pcmPath, { signal })) }

  if (duration <= MAX_SECONDS) return { duration, ...await encodeClip(dir, tools, 0, samples, signal) }
  // Split on the decoded sample clock, not a byte offset in the compressed source.
  // Leave at least one second in the second clip even at 20:00.001.
  const cut = Math.min(MAX_SECONDS * 16000, samples - 16000)
  const first = await encodeClip(dir, tools, 0, cut, signal)
  const second = await encodeClip(dir, tools, cut, samples, signal)
  return { duration, ...first, continuation: { start: cut / 16000, ...second } }
}

async function encodeClip(dir, tools, start, end, signal) {
  const output = start ? 'tail.m4a' : 'audio.m4a'
  if (end - start <= WAV_SECONDS * 16000) {
    const pcm = await execute(dir, tools.ffmpeg, ['-v', 'error', '-nostdin', '-xerror', '-f', 's16le',
      '-ar', '16000', '-ac', '1', '-protocol_whitelist', 'fd', '-fd', '0', '-i', 'fd:',
      '-af', `atrim=start_sample=${start}:end_sample=${end}`, '-f', 's16le', 'pipe:1'],
      (end - start) * 2, 'MEDIA_LIMIT', signal, undefined, 'pcm')
    if (pcm.length !== (end - start) * 2) throw error('MEDIA_INVALID')
    return { audioMime: 'audio/wav', audio: wav(pcm) }
  }
  // Use a seekable M4A so FFmpeg records encoder priming and the final short
  // packet in its sample tables. A fragmented pipe would extend the recording.
  await execute(dir, tools.ffmpeg, ['-v', 'error', '-nostdin', '-xerror', '-threads', '1', '-f', 's16le',
    '-ar', '16000', '-ac', '1', '-protocol_whitelist', 'fd', '-fd', '0', '-i', 'fd:', '-map', '0:a:0',
    '-af', `atrim=start_sample=${start}:end_sample=${end},asetpts=PTS-STARTPTS`,
    '-threads', '1', '-c:a', 'aac', '-b:a', '64k', '-movie_timescale', '16000', '-f', 'ipod'],
    AAC_LIMIT, 'MEDIA_LIMIT', signal, output, 'pcm')
  return { audioMime: 'audio/mp4', audio: await readFile(join(dir, output), { signal }) }
}

async function convert(dir, tools, format, kind, signal) {
  const input = ['-v', 'error', '-max_alloc', '67108864', '-threads', '1', '-max_pixels', String(MAX_PIXELS),
    '-max_streams', '8', '-codec_whitelist', CODECS, '-protocol_whitelist', 'fd', '-format_whitelist', format,
    '-f', format, ...(format === 'mov' ? ['-enable_drefs', '0', '-use_absolute_path', '0'] : []), '-fd', '0', '-i', 'fd:']
  const probe = async (args, limit) => JSON.parse((await execute(dir, tools.ffprobe,
    [...input, '-of', 'json=compact=1', ...args], limit, 'MEDIA_LIMIT', signal)).toString())
  const decode = (args, limit, overflow) => execute(dir, tools.ffmpeg,
    ['-nostdin', '-xerror', '-filter_threads', '1', ...input, '-map_metadata', '-1', '-map_chapters', '-1',
      '-threads', '1', ...args, 'pipe:1'], limit, overflow, signal)
  const meta = await probe(['-show_entries', 'stream=index,codec_type,codec_name,width,height,channels,sample_rate,start_time,duration:stream_disposition=attached_pic:format=duration'], 65536)
  const audio = meta.streams?.find(s => s.codec_type === 'audio')
  const video = meta.streams?.find(s => s.codec_type === 'video' && !s.disposition?.attached_pic)
  if (kind === 'audio' ? !audio || video : !video) throw error('MEDIA_INVALID')
  if (video) geometry(video)
  if (audio && !(audio.channels > 0 && audio.channels <= 8 && audio.sample_rate >= 4000 && audio.sample_rate <= 192000)) throw error('MEDIA_LIMIT')
  const streams = [video, audio].filter(Boolean)
  const origin = Math.min(...streams.map(s => Number(s.start_time ?? 0)))
  const maximum = video ? MAX_SECONDS : MAX_AUDIO_SECONDS
  const declared = Math.max(seconds(meta.format?.duration ?? 0, maximum), ...streams.map(s => seconds(s.duration ?? 0, maximum)))
  const result = { frames: [], duration: 0 }
  if (audio) Object.assign(result, await prepareAudio(dir, tools, input, audio, origin, format, maximum, signal))
  if (video) {
    const { frames } = await probe(['-select_streams', String(video.index), '-show_frames', '-show_entries',
      'frame=best_effort_timestamp_time,duration_time,pkt_duration_time,width,height:frame_side_data='], 24 * 1024 * 1024)
    const { end, times, indices } = sample(frames, origin, declared)
    const select = indices.map(n => `eq(n\\,${n})`).join('+')
    const vf = `select=${select},scale=min(640\\,iw):min(640\\,ih):force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1`
    const data = await decode(['-map', `0:${video.index}`, '-vf', vf, '-fps_mode', 'passthrough', '-frames:v', String(indices.length),
      '-c:v', 'mjpeg', '-q:v', '4', '-f', 'image2pipe'], indices.length * JPEG_LIMIT, 'MEDIA_LIMIT')
    result.frames = splitFrames(data, indices, times)
    result.duration = Math.max(result.duration, end)
  }
  return result
}

/** Local, bounded conversion of an untrusted attachment. No caller path is ever passed to FFmpeg. */
export async function convertMedia(source, kind, signal) {
  if (signal?.aborted) throw error('MEDIA_ABORTED')
  if (!['audio', 'video'].includes(kind)) throw error('MEDIA_INVALID')
  const limit = kind === 'audio' ? MAX_AUDIO_BYTES : MAX_VIDEO_BYTES
  if (Buffer.isBuffer(source)) {
    if (source.length < 12) throw error('MEDIA_INVALID')
    if (source.length > limit) throw error('MEDIA_TOO_LARGE')
    demuxer(source, kind)
  } else if (typeof source?.[Symbol.asyncIterator] !== 'function') throw error('MEDIA_INVALID')
  const timeout = AbortSignal.timeout(180000)
  const stop = signal ? AbortSignal.any([signal, timeout]) : timeout
  try {
    const tools = await findTools()
    const dir = await mkdtemp(join(tmpdir(), 'dsh-media-'))
    try {
      const format = await saveInput(dir, source, kind, limit, stop)
      stop.throwIfAborted()
      return await convert(dir, tools, format, kind, stop)
    } finally { await rm(dir, { recursive: true, force: true, maxRetries: 3 }) }
  } catch (e) {
    if (signal?.aborted) throw error('MEDIA_ABORTED')
    if (timeout.aborted) throw error('MEDIA_TIMEOUT')
    throw error(Object.hasOwn(messages, e?.code) ? e.code : 'MEDIA_FAILED')
  }
}
