import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { accessSync, constants, realpathSync } from 'node:fs'
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { delimiter, isAbsolute, join, relative, sep } from 'node:path'
import test from 'node:test'
import { convertMedia, MAX_AUDIO_BYTES, MAX_VIDEO_BYTES, MAX_SECONDS, MAX_FRAMES } from '../multi/media-convert.js'

const windows = process.platform === 'win32'
const dirs = (process.env.PATH ?? '').split(delimiter).filter(d => isAbsolute(d) && (!windows || /^[a-z]:[\\/]/i.test(d)))
function binary(name) {
  for (const dir of dirs) {
    try {
      const path = realpathSync(join(dir, name + (windows ? '.exe' : '')))
      const rel = relative(realpathSync(process.cwd()), path)
      if ((!isAbsolute(rel) && !rel.startsWith('..' + sep)) || path.split(sep).includes('node_modules')) continue
      accessSync(path, constants.X_OK)
      return path
    } catch { /* Optional dependency. */ }
  }
}
const ffmpeg = binary('ffmpeg'), ffprobe = binary('ffprobe')
const run = (exe, args) => spawnSync(exe, args, { cwd: tmpdir(), timeout: 15000, windowsHide: true, encoding: 'utf8' })
const supported = [ffmpeg, ffprobe].every(exe => exe && /^\s*fd\s*$/m.test(run(exe, ['-v', 'error', '-protocols']).stdout ?? ''))
const local = { skip: supported ? false : 'requires FFmpeg and FFprobe with seekable fd input' }
const audio = ['-f', 'lavfi', '-i', 'sine=frequency=523:duration=0.4']
const color = (size = '160x96', duration = 0.4) => ['-f', 'lavfi', '-i', `color=c=red:s=${size}:r=10:d=${duration}`]

async function synthetic(ext, args) {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-fixture-'))
  const path = join(dir, 'sample.' + ext)
  try {
    const r = run(ffmpeg, ['-v', 'error', ...args, '-threads', '1', path])
    assert.equal(r.status, 0, `FFmpeg fixture generation failed for ${ext}`)
    return await readFile(path)
  } finally { await rm(dir, { recursive: true, force: true }) }
}

function checkAudio(wav) {
  assert.ok(Buffer.isBuffer(wav))
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF')
  assert.equal(wav.toString('ascii', 8, 16), 'WAVEfmt ')
  assert.equal(wav.readUInt32LE(4), wav.length - 8)
  assert.equal(wav.readUInt16LE(20), 1)
  assert.equal(wav.readUInt16LE(22), 1)
  assert.equal(wav.readUInt32LE(24), 16000)
  assert.equal(wav.readUInt16LE(34), 16)
  assert.equal(wav.readUInt32LE(40), wav.length - 44)
  assert.ok(wav.subarray(44).some(b => b !== 0))
}

test('media: refuse playlists, references, invalid kind, size and cancellation before tool discovery', async () => {
  assert.equal(MAX_AUDIO_BYTES, 100 * 1024 * 1024)
  assert.equal(MAX_VIDEO_BYTES, 512 * 1024 * 1024)
  assert.equal(MAX_SECONDS, 1200)
  assert.equal(MAX_FRAMES, 20)
  for (const text of ['#EXTM3U\n#EXTINF:2\nhttps://example.invalid/x', 'ffconcat version 1.0\nfile file:/sensitive', '[playlist]\nFile1=pipe:0']) {
    for (const kind of ['audio', 'video']) await assert.rejects(convertMedia(Buffer.from(text), kind), { code: 'MEDIA_INVALID' })
  }
  await assert.rejects(convertMedia(Buffer.from('RIFF0000WAVE'), 'mp3'), { code: 'MEDIA_INVALID' })
  await assert.rejects(convertMedia(Buffer.alloc(MAX_AUDIO_BYTES + 1), 'audio'), { code: 'MEDIA_TOO_LARGE' })
  await assert.rejects(convertMedia(Buffer.alloc(12), 'video', AbortSignal.abort(Error('private'))), { code: 'MEDIA_ABORTED' })
})

test('media: current directory and relative PATH cannot supply executables', async () => {
  const old = process.env.PATH
  try {
    process.env.PATH = ['', '.', process.cwd(), 'node_modules/.bin'].join(delimiter)
    await assert.rejects(convertMedia(Buffer.from('RIFF0000WAVE'), 'audio'), { code: 'MEDIA_TOOLS_UNAVAILABLE' })
  } finally { process.env.PATH = old }
})

test('media: normalize WAV, MP3, OGG and non-faststart M4A to mono PCM16, not compressed WAV', local, async () => {
  for (const ext of ['wav', 'mp3', 'ogg', 'm4a']) {
    const result = await convertMedia(await synthetic(ext, [...audio, '-ac', '2']), 'audio')
    checkAudio(result.audio)
    assert.equal(result.audioMime, 'audio/wav')
    assert.equal(result.duration, (result.audio.length - 44) / 32000)
    assert.ok(result.duration >= 0.35 && result.duration < 0.5)
    assert.deepEqual(result.frames, [])
  }
})

test('media: decode MP4, MOV, WebM and MKV with a seekable descriptor and synchronized sound', local, async () => {
  for (const ext of ['mp4', 'mov', 'webm', 'mkv']) {
    const result = await convertMedia(await synthetic(ext, [...color(), ...audio]), 'video')
    checkAudio(result.audio)
    assert.equal(result.frames.length, 1)
    assert.ok(result.frames[0].seconds >= 0 && result.frames[0].seconds < result.duration)
    assert.equal(result.frames[0].jpeg.readUInt16BE(), 0xffd8)
    assert.equal(result.frames[0].jpeg.subarray(-2).toString('hex'), 'ffd9')
  }
})

test('media: sample beginning, middle and end of silent portrait video and scale within 640px', local, async () => {
  const result = await convertMedia(await synthetic('mp4', color('480x960', 9)), 'video')
  assert.equal(result.duration, 9)
  assert.equal(result.audio, undefined)
  assert.equal(result.frames.length, 6)
  for (const [i, { seconds, jpeg }] of result.frames.entries()) {
    assert.ok(Math.abs(seconds - i * 9 / 5) <= 0.101)
    assert.ok(jpeg.length <= 768 * 1024)
    const sof = jpeg.indexOf(Buffer.from([0xff, 0xc0]))
    assert.ok(sof > 0)
    assert.equal(jpeg.readUInt16BE(sof + 5), 640)
    assert.equal(jpeg.readUInt16BE(sof + 7), 320)
  }
})

test('media: refuse damaged containers, disguised playlists, wrong streams, excess geometry and duration', local, async () => {
  await assert.rejects(convertMedia(Buffer.from('OggS#EXTM3U\nhttps://example.invalid/SECRET'), 'audio'),
    e => e.code === 'MEDIA_INVALID' && !e.message.includes('SECRET') && !e.cause)
  await assert.rejects(convertMedia(await synthetic('m4a', audio), 'video'), { code: 'MEDIA_INVALID' })
  await assert.rejects(convertMedia(await synthetic('mp4', [...color(), ...audio]), 'audio'), { code: 'MEDIA_INVALID' })
  await assert.rejects(convertMedia(await synthetic('mp4', color('4240x64')), 'video'), { code: 'MEDIA_GEOMETRY' })
  const long = await synthetic('wav', ['-f', 'lavfi', '-i', 'sine=duration=2400.1:sample_rate=8000'])
  await assert.rejects(convertMedia(long, 'audio'), { code: 'MEDIA_TOO_LONG' })
  // Understate the Matroska duration. Reject excess decoded PCM instead of silently truncating it.
  const fake = await synthetic('mkv', [...color(), '-f', 'lavfi', '-i', 'sine=duration=1201:sample_rate=16000', '-c:a', 'pcm_s16le'])
  const duration = fake.indexOf(Buffer.from([0x44, 0x89, 0x88]))
  assert.ok(duration > 0)
  fake.writeDoubleBE(500, duration + 3)
  await assert.rejects(convertMedia(fake, 'video'), { code: 'MEDIA_TOO_LONG' })
})

test('media: abort conversion and clean up its temporary input', local, async () => {
  const bytes = await synthetic('mp4', color('640x480', 10))
  const root = await mkdtemp(join(tmpdir(), 'dsh-cancel-'))
  const key = windows ? 'TEMP' : 'TMPDIR', old = process.env[key]
  const controller = new AbortController()
  try {
    process.env[key] = root
    const pending = convertMedia(bytes, 'video', controller.signal)
    const timer = setTimeout(() => controller.abort(), 20)
    try { await assert.rejects(pending, { code: 'MEDIA_ABORTED' }) } finally { clearTimeout(timer) }
    assert.deepEqual(await readdir(root), [])
  } finally {
    if (old === undefined) delete process.env[key]
    else process.env[key] = old
    await rm(root, { recursive: true, force: true })
  }
})

test('media: split stream header, EOF integrity, byte cap and cancellation of a stalled producer', local, async () => {
  const bytes = await synthetic('wav', audio)
  async function* split() {
    for (let i = 0; i < 12; i++) yield new Uint8Array([bytes[i]])
    yield bytes.subarray(12)
  }
  checkAudio((await convertMedia(split(), 'audio')).audio)
  async function* corrupt() { yield bytes; throw new Error('PRIVATE') }
  await assert.rejects(convertMedia(corrupt(), 'audio'), e => e.code === 'MEDIA_UNAVAILABLE' && !e.message.includes('PRIVATE'))
  async function* tooLarge() {
    const chunk = Buffer.alloc(4 * 1024 * 1024)
    for (let i = 0; i < MAX_AUDIO_BYTES / chunk.length; i++) yield chunk
    yield new Uint8Array([1])
  }
  await assert.rejects(convertMedia(tooLarge(), 'audio'), { code: 'MEDIA_TOO_LARGE' })
  const controller = new AbortController()
  let closed = false
  const stalled = { [Symbol.asyncIterator]() { return {
    next() { controller.abort(); return new Promise(() => {}) },
    return() { closed = true; return { done: true } },
  } } }
  await assert.rejects(convertMedia(stalled, 'video', controller.signal), { code: 'MEDIA_ABORTED' })
  assert.equal(closed, true)
})

test('media: exactly 20 minutes in AAC without excess padding or dropping the last second', local, async () => {
  // 1200 * 44100 is not a multiple of AAC's 1024-sample packet size.
  const source = await synthetic('m4a', ['-f', 'lavfi', '-i', 'sine=duration=1:sample_rate=44100', '-af', 'adelay=1199000'])
  const result = await convertMedia(source, 'audio')
  assert.equal(result.duration, 1200)
  assert.equal(result.audioMime, 'audio/mp4')
  assert.equal(result.audio.toString('ascii', 4, 8), 'ftyp')
  assert.ok(result.audio.length < 16 * 1024 * 1024)
  const dir = await mkdtemp(join(tmpdir(), 'dsh-boundary-'))
  try {
    const path = join(dir, 'check.m4a')
    await writeFile(path, result.audio)
    const probe = run(ffprobe, ['-v', 'error', '-i', path, '-show_entries', 'stream=codec_name,channels,sample_rate,duration_ts', '-of', 'json'])
    assert.equal(probe.status, 0)
    const [stream] = JSON.parse(probe.stdout).streams
    assert.equal(stream.codec_name, 'aac')
    assert.equal(stream.channels, 1)
    assert.equal(Number(stream.sample_rate), 16000)
    assert.equal(stream.duration_ts, 1200 * 16000)
    const end = spawnSync(ffmpeg, ['-v', 'error', '-ss', '1199', '-i', path, '-f', 's16le', 'pipe:1'], { windowsHide: true, timeout: 10000 })
    assert.equal(end.status, 0)
    assert.equal(end.stdout.length, 32000)
    assert.ok(end.stdout.some(n => n !== 0))
  } finally { await rm(dir, { recursive: true, force: true }) }
})

test('media: WAV cutoff uses presented duration, not encoded AAC frame count', local, async () => {
  const encode = (duration, rate) => synthetic('m4a', ['-f', 'lavfi', '-i', `anullsrc=r=${rate}:cl=mono:d=${duration}`])
  const exact = await convertMedia(await encode(120, 44100), 'audio')
  assert.equal(exact.audioMime, 'audio/wav')
  assert.equal(exact.duration, 120)
  const longer = await convertMedia(await encode(120.001, 16000), 'audio')
  assert.equal(longer.audioMime, 'audio/mp4')
  assert.equal(longer.duration, 120.001)
  const edge = await convertMedia(await encode(1200.001, 16000), 'audio')
  assert.equal(edge.continuation.start, 1199.001)
  assert.equal(edge.continuation.audio.length, 32044)
  const full = await convertMedia(await encode(2400, 16000), 'audio')
  assert.equal(full.duration, 2400)
  assert.equal(full.continuation.start, 1200)
  assert.equal(full.continuation.audioMime, 'audio/mp4')
  await assert.rejects(convertMedia(await encode(2400.001, 16000), 'audio'), { code: 'MEDIA_TOO_LONG' })
})

test('media: long low-fps video yields twenty adaptive frames including the first and last', local, async () => {
  const bytes = await synthetic('mp4', ['-f', 'lavfi', '-i', 'color=c=red:s=64x64:r=1:d=1200'])
  const result = await convertMedia(bytes, 'video')
  assert.equal(result.frames.length, MAX_FRAMES)
  assert.equal(result.frames[0].seconds, 0)
  assert.equal(result.frames.at(-1).seconds, 1199)
  assert.equal(result.duration, 1200)
  assert.ok(result.frames.every((f, i) => !i || f.seconds > result.frames[i - 1].seconds))
})
