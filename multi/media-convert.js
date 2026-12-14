import { spawn } from 'node:child_process'
import { constants } from 'node:fs'
import { access, mkdtemp, open, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { delimiter, isAbsolute, join, relative, sep } from 'node:path'

export const MAX_MEDIA_BYTES = 32 * 1024 * 1024
const MAX_SECONDS = 120
const PCM_RATE = 16000 * 2
const MAX_PIXELS = 4096 * 2304
const JPEG_LIMIT = 768 * 1024
const WINDOWS = process.platform === 'win32'
const CODECS = 'pcm_u8,pcm_s16le,pcm_s24le,pcm_s32le,pcm_f32le,pcm_f64le,pcm_alaw,pcm_mulaw,mp3,mp3float,vorbis,opus,flac,aac,alac,h264,hevc,vp8,vp9,av1,libdav1d,mpeg4,mjpeg'
const messages = {
  MEDIA_ABORTED: 'Обработка медиа отменена.',
  MEDIA_TIMEOUT: 'Превышено время обработки медиа. Попробуйте более короткий файл.',
  MEDIA_TOO_LARGE: 'Размер медиафайла превышает 32 МиБ.',
  MEDIA_TOO_LONG: 'Длительность записи превышает 120 секунд.',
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
async function execute(dir, exe, args, limit, overflow, signal) {
  const input = await open(join(dir, 'input'), 'r')
  try {
    signal.throwIfAborted()
    return await new Promise((resolve, reject) => {
      const env = WINDOWS ? { SystemRoot: process.env.SystemRoot, WINDIR: process.env.WINDIR } : {}
      const child = spawn(exe, args, { stdio: [input.fd, 'pipe', 'pipe'], cwd: dir, env, windowsHide: true, shell: false })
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
        else if (code !== 0 || diagnostic || !total) reject(error('MEDIA_INVALID'))
        else resolve(Buffer.concat(chunks, total))
      })
      signal.addEventListener('abort', abort, { once: true })
      if (signal.aborted) abort()
    })
  } finally { await input.close() }
}

function seconds(value) {
  const n = Number(value)
  if (!Number.isFinite(n) || n < 0) throw error('MEDIA_INVALID')
  if (n > MAX_SECONDS) throw error('MEDIA_TOO_LONG')
  return n
}

function geometry({ width, height }) {
  if (!(width > 0 && height > 0 && width <= 4096 && height <= 4096 && width * height <= MAX_PIXELS)) throw error('MEDIA_GEOMETRY')
}

function wav(pcm, delay) {
  const offset = Math.round(delay * 16000) * 2
  const size = offset + pcm.length
  if (size > PCM_RATE * MAX_SECONDS) throw error('MEDIA_TOO_LONG')
  if (pcm.length < 400 || pcm.length % 2) throw error('MEDIA_INVALID')
  const out = Buffer.alloc(44 + size)
  out.write('RIFF'); out.writeUInt32LE(36 + size, 4); out.write('WAVEfmt ', 8)
  out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22)
  out.writeUInt32LE(16000, 24); out.writeUInt32LE(PCM_RATE, 28)
  out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(size, 40)
  pcm.copy(out, 44 + offset)
  return out
}

// Measure decoded video, not just container duration. Selecting source frame numbers
// avoids fps duplication and keeps timestamps meaningful for variable-rate recordings.
function sample(frames, origin, declared) {
  if (!frames?.length) throw error('MEDIA_INVALID')
  if (frames.length > 14400) throw error('MEDIA_LIMIT')
  let end = 0, previous = 0
  const times = frames.map(frame => {
    geometry(frame)
    const t = seconds(Number(frame.best_effort_timestamp_time) - origin)
    if (t < previous || frame.width !== frames[0].width || frame.height !== frames[0].height) throw error('MEDIA_INVALID')
    end = Math.max(end, seconds(t + Number(frame.duration_time ?? frame.pkt_duration_time ?? 0)))
    previous = t
    return t
  })
  if (end === previous) end = Math.max(declared, seconds(previous + (times.length > 1 ? previous - times.at(-2) : 0)))
  if (!(end > previous)) throw error('MEDIA_INVALID')
  const count = Math.min(6, times.length, Math.ceil(end - times[0]))
  const indices = new Set()
  for (let i = 0; i < count; i++) {
    const target = times[0] + (i + 0.5) * (end - times[0]) / count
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

async function convert(dir, tools, format, kind, signal) {
  const input = ['-v', 'error', '-max_alloc', '67108864', '-threads', '1', '-max_pixels', String(MAX_PIXELS),
    '-max_streams', '8', '-codec_whitelist', CODECS, '-protocol_whitelist', 'fd', '-format_whitelist', format,
    '-f', format, ...(format === 'mov' ? ['-enable_drefs', '0', '-use_absolute_path', '0'] : []), '-fd', '0', '-i', 'fd:']
  const probe = async (args, limit) => JSON.parse((await execute(dir, tools.ffprobe,
    [...input, '-of', 'json=compact=1', ...args], limit, 'MEDIA_LIMIT', signal)).toString())
  const decode = (args, limit, overflow) => execute(dir, tools.ffmpeg,
    ['-nostdin', '-xerror', '-filter_threads', '1', ...input, '-map_metadata', '-1', '-map_chapters', '-1',
      '-threads', '1', ...args, 'pipe:1'], limit, overflow, signal)
  const meta = await probe(['-show_entries', 'stream=index,codec_type,width,height,channels,sample_rate,start_time,duration:stream_disposition=attached_pic:format=duration'], 65536)
  const audio = meta.streams?.find(s => s.codec_type === 'audio')
  const video = meta.streams?.find(s => s.codec_type === 'video' && !s.disposition?.attached_pic)
  if (kind === 'audio' ? !audio || video : !video) throw error('MEDIA_INVALID')
  if (video) geometry(video)
  if (audio && !(audio.channels > 0 && audio.channels <= 8 && audio.sample_rate > 0 && audio.sample_rate <= 192000)) throw error('MEDIA_LIMIT')
  const streams = [video, audio].filter(Boolean)
  const origin = Math.min(...streams.map(s => Number(s.start_time ?? 0)))
  const declared = Math.max(seconds(meta.format?.duration ?? 0), ...streams.map(s => seconds(s.duration ?? 0)))
  const result = { frames: [], duration: 0 }
  if (audio) {
    // No -t or -shortest: decode to EOF and reject even one excess sample.
    const pcm = await decode(['-map', `0:${audio.index}`, '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', '-f', 's16le'],
      PCM_RATE * MAX_SECONDS, 'MEDIA_TOO_LONG')
    result.audio = wav(pcm, seconds(Number(audio.start_time ?? 0) - origin))
    result.duration = (result.audio.length - 44) / PCM_RATE
  }
  if (video) {
    const { frames } = await probe(['-select_streams', String(video.index), '-show_frames', '-show_entries',
      'frame=best_effort_timestamp_time,duration_time,pkt_duration_time,width,height'], 3 * 1024 * 1024)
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
export async function convertMedia(bytes, kind, signal) {
  if (signal?.aborted) throw error('MEDIA_ABORTED')
  if (!Buffer.isBuffer(bytes) || bytes.length < 12 || !['audio', 'video'].includes(kind)) throw error('MEDIA_INVALID')
  if (bytes.length > MAX_MEDIA_BYTES) throw error('MEDIA_TOO_LARGE')
  const format = demuxer(bytes, kind)
  const timeout = AbortSignal.timeout(45000)
  const stop = signal ? AbortSignal.any([signal, timeout]) : timeout
  try {
    const tools = await findTools()
    const dir = await mkdtemp(join(tmpdir(), 'dsh-media-'))
    try {
      await writeFile(join(dir, 'input'), bytes, { flag: 'wx', mode: 0o600, signal: stop })
      return await convert(dir, tools, format, kind, stop)
    } finally { await rm(dir, { recursive: true, force: true, maxRetries: 3 }) }
  } catch (e) {
    if (signal?.aborted) throw error('MEDIA_ABORTED')
    if (timeout.aborted) throw error('MEDIA_TIMEOUT')
    throw error(Object.hasOwn(messages, e?.code) ? e.code : 'MEDIA_FAILED')
  }
}
