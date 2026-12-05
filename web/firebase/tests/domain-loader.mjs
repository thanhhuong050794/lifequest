import { pathToFileURL } from 'node:url';
export async function resolve(specifier, context, nextResolve) {
  const target = specifier.startsWith('file:') ? new URL(specifier)
    : (specifier.startsWith('.') && context.parentURL ? new URL(specifier, context.parentURL) : null);
  const marker = '/web/js/domain/';
  if (target && target.pathname.includes(marker)) {
    const relative = target.pathname.split(marker)[1];
    return { url: new URL(relative, pathToFileURL(`${process.env.LIFEQUEST_DOMAIN_ROOT.replaceAll('\\', '/')}/`)).href,
      shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
