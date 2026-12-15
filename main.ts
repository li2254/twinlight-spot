/** Offline, deterministic make.fun staging entry. Node 22.18+ supports .ts directly. */
import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const source = dirname(fileURLToPath(import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || './dist');
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Never let a configured output replace the source tree or its parents.
const sourceFromOutput = relative(output, source);
if (sourceFromOutput === '' || (!sourceFromOutput.startsWith('..' + sep) && sourceFromOutput !== '..' && !isAbsolute(sourceFromOutput))) {
  throw new Error('MAKEFUN_OUTPUT_DIR must not be the source directory or an ancestor of it.');
}
for (const name of ['game', 'screenshots', 'vendor']) {
  const sub = relative(join(source, name), output);
  if (sub === '' || (!sub.startsWith('..' + sep) && sub !== '..' && !isAbsolute(sub))) {
    throw new Error('Output must be outside the source game, screenshots, and vendor directories.');
  }
}
function files(dir, prefix = '') {
  const result = [];
  if (!existsSync(dir)) return result;
  for (const name of readdirSync(dir).sort()) {
    const at = join(dir, name), item = lstatSync(at);
    if (item.isSymbolicLink()) throw new Error('Symlinks are not packaged: ' + join(prefix, name));
    if (item.isDirectory()) result.push(...files(at, join(prefix, name)));
    else if (item.isFile()) result.push(join(prefix, name));
  }
  return result.sort();
}
const gameFiles = files(join(source, 'game'));
const screenshotFiles = files(join(source, 'screenshots'));
if (!gameFiles.includes('index.html')) throw new Error('Missing game/index.html');
if (gameFiles.length > caps.game_max_files) throw new Error('Game file cap exceeded');
let gameBytes = 0;
for (const name of gameFiles) {
  gameBytes += lstatSync(join(source, 'game', name)).size;
  if (Buffer.byteLength('game/' + name.split(sep).join('/')) > caps.game_path_max_bytes) throw new Error('Game path cap exceeded: ' + name);
}
if (gameBytes > caps.game_max_bytes) throw new Error('Game byte cap exceeded');
if (screenshotFiles.length > caps.screenshots.max) throw new Error('Screenshot count cap exceeded');
for (const name of screenshotFiles) {
  if (lstatSync(join(source, 'screenshots', name)).size > caps.screenshots.max_bytes) throw new Error('Screenshot byte cap exceeded: ' + name);
}

mkdirSync(output, { recursive: true });
// Only these managed output paths are replaced; unrelated output files are preserved.
for (const name of ['game', 'screenshots']) {
  const staged = join(output, name);
  if (existsSync(staged) && lstatSync(staged).isSymbolicLink()) throw new Error('Staging path must not be a symlink: ' + name);
  rmSync(staged, { recursive: true, force: true });
  mkdirSync(staged, { recursive: true });
  const list = name === 'game' ? gameFiles : screenshotFiles;
  for (const entry of list) {
    const to = join(staged, entry);
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(join(source, name, entry), to);
  }
}
writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
console.log('Twinlight staged: ' + gameFiles.length + ' game file, ' + screenshotFiles.length + ' screenshots.');
