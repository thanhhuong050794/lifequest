// Node 24's built-in TS support loads the unchanged Expo domain as the oracle.
// The web runtime itself never imports this loader or Zod.
import {registerHooks, createRequire} from 'node:module';
import {existsSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../../', import.meta.url));
const require = createRequire(import.meta.url);
const zodUrl = pathToFileURL(require.resolve('zod', {paths: [root, process.env.LIFEQUEST_REFERENCE_ROOT].filter(Boolean)})).href;
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      let name = path.join(root, 'src', specifier.slice(2)) + '.ts';
      if (!existsSync(name)) name = path.join(root, 'src', specifier.slice(2), 'index.ts');
      return {url: pathToFileURL(name).href, shortCircuit: true};
    }
    if (specifier === 'zod') {
      return {url: zodUrl, shortCircuit: true};
    }
    return nextResolve(specifier, context);
  },
});

export async function reference(name) {
  return import(new URL(`../../src/domain/${name}.ts`, import.meta.url));
}
