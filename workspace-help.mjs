import {parse} from 'acorn';

const destinations = new Set([
  'https://docs.excalidraw.com',
  'https://plus.excalidraw.com/blog',
  'https://github.com/excalidraw/excalidraw/issues',
  'https://youtube.com/@excalidraw'
]);

function children(node) {
  return Object.values(node).flatMap(value => Array.isArray(value) ? value : [value])
    .filter(value => value && typeof value.type === 'string');
}

/** Adapt the dependency's Help dialog while preserving the built-in shortcut tables. */
export function workspaceHelp(source) {
  const pending = [parse(source, {ecmaVersion: 'latest', sourceType: 'module'})];
  const headers = [];
  while (pending.length) {
    const node = pending.pop();
    const props = node.arguments?.[1]?.properties;
    if (node.type === 'CallExpression' && props?.some(p =>
      p.key?.name === 'className' && p.value?.value === 'HelpDialog__header')) {
      const literals = new Set();
      const header = [node];
      while (header.length) {
        const child = header.pop();
        if (child.type === 'Literal' && /^https?:\/\//.test(child.value)) literals.add(child.value);
        header.push(...children(child));
      }
      if (literals.size !== destinations.size || [...destinations].some(url => !literals.has(url))) {
        throw new Error('Review the links in the Excalidraw Help header.');
      }
      headers.push(node);
    } else {
      pending.push(...children(node));
    }
  }
  if (headers.length !== 1) throw new Error('Expected exactly one Excalidraw Help header.');
  const [{start, end}] = headers;
  return source.slice(0, start) + 'null' + source.slice(end);
}
