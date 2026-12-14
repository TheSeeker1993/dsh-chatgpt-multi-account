import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { accessSync, constants, realpathSync } from 'node:fs'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { delimiter, isAbsolute, join, relative, sep } from 'node:path'
import test from 'node:test'
import { convertMedia, MAX_MEDIA_BYTES } from '../multi/media-convert.js'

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
  assert.equal(MAX_MEDIA_BYTES, 33554432)
  for (const text of ['#EXTM3U\n#EXTINF:2\nhttps://example.invalid/x', 'ffconcat version 1.0\nfile file:/sensitive', '[playlist]\nFile1=pipe:0']) {
    for (const kind of ['audio', 'video']) await assert.rejects(convertMedia(Buffer.from(text), kind), { code: 'MEDIA_INVALID' })
  }
  await assert.rejects(convertMedia(Buffer.from('RIFF0000WAVE'), 'mp3'), { code: 'MEDIA_INVALID' })
  await assert.rejects(convertMedia(Buffer.alloc(MAX_MEDIA_BYTES + 1), 'video'), { code: 'MEDIA_TOO_LARGE' })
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

test('media: sample at most six actual frames of silent portrait video and scale within 640px', local, async () => {
  const result = await convertMedia(await synthetic('mp4', color('480x960', 9)), 'video')
  assert.equal(result.duration, 9)
  assert.equal(result.audio, undefined)
  assert.equal(result.frames.length, 6)
  for (const [i, { seconds, jpeg }] of result.frames.entries()) {
    assert.ok(Math.abs(seconds - (i + 0.5) * 1.5) <= 0.101)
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
  const long = await synthetic('wav', ['-f', 'lavfi', '-i', 'sine=duration=120.1:sample_rate=8000'])
  await assert.rejects(convertMedia(long, 'audio'), { code: 'MEDIA_TOO_LONG' })
  // Understate the Matroska duration. Reject excess decoded PCM instead of silently truncating it.
  const fake = await synthetic('mkv', [...color(), '-f', 'lavfi', '-i', 'sine=duration=121:sample_rate=16000', '-c:a', 'pcm_s16le'])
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
