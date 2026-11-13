import assert from 'node:assert/strict'
import test from 'node:test'

import { buildCliArgs, parseDurations, slugOf } from '../index.js'

const config = {
  cli: '',
  python: '',
  modelPath: '/models/VoxCPM2',
  device: 'auto',
  outputDir: '',
  timeoutMs: 1_000,
  optimize: false,
  maxTextChars: 100,
}

test('design builds a VoxCPM2-first command without a denoiser', () => {
  const args = buildCliArgs({
    action: 'design',
    text: 'hello',
    output: '/tmp/out.wav',
    seed: 42,
    cfgValue: 2.5,
    steps: 12,
    normalize: true,
  }, config)

  assert.equal(args[0], 'design')
  assert.deepEqual(args.slice(1, 5), ['--text', 'hello', '--output', '/tmp/out.wav'])
  assert.ok(args.includes('--seed'))
  assert.ok(args.includes('42'))
  assert.ok(args.includes('--cfg-value'))
  assert.ok(args.includes('2.5'))
  assert.ok(args.includes('--inference-timesteps'))
  assert.ok(args.includes('12'))
  assert.ok(args.includes('--normalize'))
  assert.ok(args.includes('--no-denoiser'))
  assert.ok(args.includes('--model-path'))
  assert.ok(args.includes('/models/VoxCPM2'))
  assert.ok(args.includes('--no-optimize'))
})

test('clone carries reference and prompt audio', () => {
  const args = buildCliArgs({
    action: 'clone',
    text: 'hello',
    output: '/tmp/out.wav',
    referenceAudio: '/tmp/ref.wav',
    promptAudio: '/tmp/prompt.wav',
    promptText: 'prompt words',
    denoise: true,
  }, config)

  assert.equal(args[0], 'clone')
  assert.ok(args.includes('--reference-audio'))
  assert.ok(args.includes('/tmp/ref.wav'))
  assert.ok(args.includes('--prompt-audio'))
  assert.ok(args.includes('/tmp/prompt.wav'))
  assert.ok(args.includes('--prompt-text'))
  assert.ok(args.includes('prompt words'))
  assert.ok(args.includes('--denoise'))
  assert.ok(!args.includes('--no-denoiser'))
})

test('batch uses --input and --output-dir, never --output', () => {
  const args = buildCliArgs({
    action: 'batch',
    input: '/tmp/texts.txt',
    outputDir: '/tmp/out',
    control: 'calm narration',
  }, config)

  assert.equal(args[0], 'batch')
  assert.ok(args.includes('--input'))
  assert.ok(args.includes('/tmp/texts.txt'))
  assert.ok(args.includes('--output-dir'))
  assert.ok(args.includes('/tmp/out'))
  assert.ok(args.includes('--control'))
  assert.ok(!args.includes('--output'))
})

test('a configured device replaces auto', () => {
  const args = buildCliArgs({ action: 'design', text: 'hi', output: '/tmp/out.wav' }, { ...config, device: 'mps' })
  assert.ok(args.includes('--device'))
  assert.ok(args.includes('mps'))
})

test('durations are parsed from the CLI stderr lines', () => {
  assert.deepEqual(parseDurations('Saved audio to: /tmp/a.wav (4.48s)\n'), [4.48])
  assert.deepEqual(parseDurations('Saved: /tmp/1.wav (1.76s)\nSaved: /tmp/2.wav (2.40s)\n'), [1.76, 2.4])
  assert.deepEqual(parseDurations('no duration here'), [])
})

test('file slugs stay readable and filesystem-safe', () => {
  assert.equal(slugOf('你好，世界！'), '你好-世界')
  assert.equal(slugOf('Hello, world!'), 'Hello-world')
  assert.equal(slugOf('!!!'), 'speech')
})
