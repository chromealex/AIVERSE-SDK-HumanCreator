// Human Creator facade: the windows reach studio.human* only through src/web/humanCreatorApi.ts, and every typed
// studio.human* method of the pinned Studio (types.ts) has a native handler in the facade (StudioHumanCreator.cpp)
// or the host (StudioHost.cpp). Engine files come from AIVERSE_ROOT or build/engine/<revision>.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const lock = JSON.parse(readFileSync(join(root, 'engine.lock.json'), 'utf8'));
const engine = process.env.AIVERSE_ROOT || join(root, 'build', 'engine', lock.revision);
const native = join(engine, 'apps', 'studio-native');

function sources(dir) {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

test('windows call studio.human* only through invokeHuman', () => {
  const bare = /(?<![\w.])invoke\s*\(\s*(?:[^,()]*\?\s*)?['"`]studio\.human/;
  const offenders = sources(join(root, 'src', 'web'))
    .filter(path => !path.endsWith('humanCreatorApi.ts'))
    .filter(path => readFileSync(path, 'utf8').split('\n').some(line => bare.test(line) && !line.trim().startsWith('//')))
    .map(path => relative(root, path));
  assert.deepEqual(offenders, []);
});

test('every typed studio.human* method has a native handler in the pinned Studio', () => {
  const types = readFileSync(join(engine, 'apps', 'studio-web', 'src', 'types.ts'), 'utf8');
  const union = types.match(/export type StudioMethod = ([^;]+);/)[1];
  const methods = [...union.matchAll(/'(studio\.human\w+)'/g)].map(m => m[1]);
  assert.ok(methods.length > 30, `expected the Human Creator methods, got ${methods.length}`);
  const facade = readFileSync(join(native, 'StudioHumanCreator.cpp'), 'utf8');
  const host = readFileSync(join(native, 'StudioHost.cpp'), 'utf8');
  const handled = m => facade.includes(`"${m}"`) || host.includes(`"${m}"`) ||
    (m.startsWith('studio.humanCreator') && facade.includes('"studio.humanCreator"'));
  assert.deepEqual(methods.filter(m => !handled(m)), []);
});

test('the native session routes studio.human* to the facade only', () => {
  const session = readFileSync(join(native, 'StudioSession.cpp'), 'utf8');
  assert.ok(session.includes('dispatchHuman(method,params,reply)'));
  assert.deepEqual([...session.matchAll(/"(studio\.human\w+)"/g)].map(m => m[1]), []);
});
