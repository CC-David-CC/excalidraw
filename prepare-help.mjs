import {createHash} from 'node:crypto';
import {readFile, writeFile} from 'node:fs/promises';
import {workspaceHelp} from './workspace-help.mjs';

// Both builds ship in the same locked Excalidraw package.
const flavors = {
  dev: ['e10e24df153077770849c7d68f9a8f5db3bb1eb1576d909d1e3c9a5b024d1882', '9c188ad275a2e6edad59172e5b49f98329f36180aaad8766964999df9633fca8'],
  prod: ['7f651063487849c79a8cdedc3aa6bd04c6b0c717ee63959116f1f12dbc0a51b8', '5d5b670cc0fa11978874ed55528d027b09202b6c6d0802bbce94c6eb287bb230']
};
const digest = text => createHash('sha256').update(text).digest('hex');
for (const [flavor, [original, adapted]] of Object.entries(flavors)) {
  const file = new URL(`./node_modules/@excalidraw/excalidraw/dist/${flavor}/index.js`, import.meta.url);
  const source = await readFile(file, 'utf8');
  if (digest(source) === adapted) continue;
  if (digest(source) !== original) throw new Error('Unexpected Excalidraw input for ' + flavor);
  const result = workspaceHelp(source);
  if (digest(result) !== adapted) throw new Error('Unexpected Excalidraw Help output for ' + flavor);
  await writeFile(file, result);
}
