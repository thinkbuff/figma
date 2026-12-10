import { execFileSync } from 'node:child_process';
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

// Bump root + workspace package versions, update CHANGELOG.md via changelogen,
// and create the local release commit + tag so releasing is:
//   pnpm release [--minor|-r 0.2.0-rc.1|--no-commit|...] && git push --follow-tags
const root = path.resolve(import.meta.dirname, '..');

const args = process.argv.slice(2);
if (args[0] === '--') {
  args.shift();
}

const skipCommit = args.includes('--no-commit');
const skipTag = skipCommit || args.includes('--no-tag');

// Strip lifecycle flags so changelogen never commits/tags/publishes before
// workspace package versions are synced.
const blockedFlags = new Set([
  '--commit',
  '--no-commit',
  '--tag',
  '--no-tag',
  '--push',
  '--publish',
  '--github',
  '--no-github',
]);
const changelogenArgs = args.filter((arg) => !blockedFlags.has(arg));

const status = execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).trim();
if (status) {
  console.error('Working directory is not clean. Commit or stash your changes before releasing.');
  process.exit(1);
}

run('pnpm', ['exec', 'changelogen', '--release', '--no-commit', '--no-tag', '--no-github', ...changelogenArgs]);

const { version } = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')) as { version: string };
const workspaceManifests = globSync(['packages/*/package.json', 'playground/package.json'], { cwd: root }).toSorted();

for (const rel of workspaceManifests) {
  const file = path.join(root, rel);
  const pkg = JSON.parse(readFileSync(file, 'utf8')) as { version: string };
  pkg.version = version;
  writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
}

const tag = `v${version}`;

if (skipCommit) {
  console.log(`\nPrepared ${tag} (uncommitted).`);
  console.log('Review CHANGELOG.md, commit, tag, confirm `pnpm test:visual` if UI changed, then push:');
  console.log('  git push --follow-tags');
  process.exit(0);
}

run('git', ['add', '--', 'package.json', ...workspaceManifests, 'CHANGELOG.md']);
run('git', ['commit', '-m', `chore(release): ${tag}`]);

if (!skipTag) {
  run('git', ['tag', '-am', tag, tag]);
}

console.log(`\nCreated local release ${tag}${skipTag ? ' (without tag)' : ' (commit + tag)'}.`);
console.log('Before pushing, confirm `pnpm test:visual` passes if UI changed, then run:');
console.log('  git push --follow-tags');

function run(cmd: string, cmdArgs: string[]) {
  execFileSync(cmd, cmdArgs, { cwd: root, stdio: 'inherit' });
}
