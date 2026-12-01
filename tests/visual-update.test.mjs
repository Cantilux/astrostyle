// Local baseline regeneration helpers (scripts/visual-update.mjs).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { ciImage, dockerArgs } from '../scripts/visual-update.mjs'

test('the image is the one the CI visual job runs in', () => {
  const workflow = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8')
  assert.match(ciImage(workflow), /^mcr\.microsoft\.com\/playwright:v[\d.]+-\w+$/)
  assert.throws(() => ciImage('jobs: {}'), /no Playwright image/)
})

test('the container runs the visual suite as the host user on the mounted checkout', () => {
  const args = dockerArgs({ image: 'img:1', dir: '/home/me/astrostyle', uid: 501, gid: 20 })
  assert.deepEqual(args.slice(args.indexOf('--user'), args.indexOf('--user') + 2), [
    '--user',
    '501:20',
  ])
  assert.ok(args.includes('/home/me/astrostyle:/work'))
  assert.deepEqual(args.slice(args.indexOf('img:1')), [
    'img:1',
    'node',
    '--test',
    'tests/visual/*.visual.mjs',
  ])
})
