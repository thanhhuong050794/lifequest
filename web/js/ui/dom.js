/** Build DOM without interpolating translated or player-authored HTML. */
export function el(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  const { className, text, style, on, ...attributes } = options;
  if (className) node.className = className;
  if (text != null) node.textContent = String(text);
  for (const [key, value] of Object.entries(style ?? {})) {
    if (key.startsWith('--')) node.style.setProperty(key, String(value));
    else node.style[key] = value;
  }
  for (const [key, value] of Object.entries(attributes)) {
    if (value == null || value === false) continue;
    if (key in node && !key.startsWith('aria-') && key !== 'role') node[key] = value;
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  for (const [event, listener] of Object.entries(on ?? {})) node.addEventListener(event, listener);
  append(node, children);
  return node;
}

export function append(node, children) {
  for (const child of [children].flat(Infinity)) {
    if (child != null && child !== false) node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

/** Subscribe for the mounted screen's lifetime. Render once immediately. */
export function watch(context, render) {
  render(context.stores.getState());
  const unsubscribe = context.stores.subscribe(() => render(context.stores.getState()));
  context.signal.addEventListener('abort', unsubscribe, { once: true });
  return unsubscribe;
}

export const formatNumber = (value) => new Intl.NumberFormat('en-US').format(value);
