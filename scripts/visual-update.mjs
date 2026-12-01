// Regenerates the visual regression baselines locally: runs `bun run test:visual` in the Playwright
// image of the CI visual job (Docker, the host architecture), then copies the screenshots that no
// longer match (tests/visual/output/actual/) over tests/visual/screenshots/. Baselines that still
// match are left untouched. Run `bun install` first: the container reuses the checkout's
// node_modules, whose visual-test dependencies are plain JavaScript.
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const outputDir = join(root, 'tests/visual/output')
const actualDir = join(outputDir, 'actual')
const baselineDir = join(root, 'tests/visual/screenshots')

/** Returns the Playwright image the CI workflow text `workflow` runs the visual job in. */
export function ciImage(workflow) {
  const image = workflow.match(/image:\s*(mcr\.microsoft\.com\/playwright:\S+)/)?.[1]
  if (!image) throw new Error('no Playwright image in .github/workflows/ci.yml')
  return image
}

/**
 * Returns the `docker run` arguments that run the visual suite in `image` on the checkout at
 * `dir`, as the host user `uid:gid` so every file it writes stays owned by that user.
 */
export function dockerArgs({ image, dir, uid, gid }) {
  return [
    'run',
    '--rm',
    '--user',
    `${uid}:${gid}`,
    '--env',
    'HOME=/tmp',
    '--volume',
    `${dir}:/work`,
    '--workdir',
    '/work',
    image,
    'node',
    '--test',
    'tests/visual/*.visual.mjs',
  ]
}

// Lists the files under `dir`, relative to it (an empty list when it does not exist).
function listFiles(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1))
    .sort()
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!existsSync(join(root, 'node_modules/playwright'))) {
    console.error('node_modules is missing: run `bun install` first.')
    process.exit(1)
  }
  const image = ciImage(readFileSync(join(root, '.github/workflows/ci.yml'), 'utf8'))
  rmSync(outputDir, { recursive: true, force: true })
  console.log(`Running the visual suite in ${image}…`)
  const run = spawnSync(
    'docker',
    dockerArgs({ image, dir: root, uid: process.getuid(), gid: process.getgid() }),
    { stdio: 'inherit' },
  )
  if (run.error) {
    console.error(`Could not start Docker: ${run.error.message}`)
    process.exit(1)
  }
  const changed = listFiles(actualDir)
  if (run.status !== 0 && changed.length === 0) {
    console.error('The visual suite failed without new screenshots: see the output above.')
    process.exit(run.status ?? 1)
  }
  if (changed.length === 0) {
    console.log('Every baseline matches: nothing to update.')
  } else {
    cpSync(actualDir, baselineDir, { recursive: true })
    console.log(`Updated ${changed.length} baseline(s) in tests/visual/screenshots/:`)
    for (const file of changed) console.log(`  ${file}`)
    console.log('Check them (diffs in tests/visual/output/diff/), then commit them.')
  }
}
