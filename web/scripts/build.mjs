import { cp, mkdir, readFile, readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const output = path.resolve(root, 'dist');
async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map(entry => entry.isDirectory()
    ? walk(path.join(directory, entry.name)) : path.join(directory, entry.name)))).flat();
}
const modules = [...await walk(path.join(root, 'js')), ...await walk(path.join(root, 'character'))].filter(file => file.endsWith('.js'));
let checked = 0;
for (const filename of modules) {
  const source = await readFile(filename, 'utf8');
  const imports = [...source.matchAll(/\b(?:import|export)\s+(?:[^;'"`]*?\sfrom\s*)?['"]([^'"]+)['"]/g)].map(match => match[1]);
  // Route bundles are loaded dynamically; require every declared feature at build time.
  if (filename.endsWith(`${path.sep}app${path.sep}routes.js`)) imports.push(...[...source.matchAll(/['"](\.\.\/features\/[^'"]+\.js)['"]/g)].map(match => match[1]));
  for (const specifier of imports) {
    if (!specifier.startsWith('.')) continue;
    const dependency = path.resolve(path.dirname(filename), specifier);
    if (!dependency.startsWith(`${root}${path.sep}`) || !(await stat(dependency)).isFile()) throw new Error(`Missing browser import: ${filename} -> ${specifier}`);
    checked++;
  }
}
// This fixed, generated directory is the only recursive removal performed by the build.
if (path.dirname(output) !== root || path.basename(output) !== 'dist') throw new Error('Unsafe build output');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(path.join(root, 'index.html'), path.join(output, 'index.html'));
for (const directory of ['assets', 'css', 'js', 'character']) await cp(path.join(root, directory), path.join(output, directory), {
  recursive: true, filter: source => !/\.(md|mjs|py|html)$/.test(source),
});
console.log(`Built ${output}; verified ${checked} relative imports across ${modules.length} browser modules.`);
