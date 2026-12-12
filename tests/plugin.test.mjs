// Smoke test of the built bundle (build/plugin/main.js) against a fake Studio plugin API:
// - the module loads without React (Studio binds it in activate);
// - it carries no copy of Studio-owned modules (bridge, UI kit, native overlay, viewport host, asset picker, mock);
// - activate() replaces exactly the two built-in windows and the replacements render with Studio's React and UI;
// - a Studio without plugin components is refused with a readable error.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// The windows read a few browser globals while rendering; the server render gets small stand-ins.
const store = new Map();
globalThis.window ??= globalThis;
globalThis.localStorage ??= { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
globalThis.document ??= { documentElement: { lang: 'en', classList: { contains: () => false } }, addEventListener() {}, removeEventListener() {} };
globalThis.addEventListener ??= () => {};
globalThis.removeEventListener ??= () => {};

const bundle = fileURLToPath(new URL('../build/plugin/main.js', import.meta.url));
const inputs = JSON.parse(readFileSync(new URL('../build/inputs.json', import.meta.url), 'utf8'));

function fakeStudio(overrides = {}) {
  const parts = [];
  const calls = [];
  // Any UI kit component renders as a tagged div with its children; enough to render the windows on the server.
  const ui = new Proxy({}, { get: (_, name) => typeof name === 'string'
    ? ({ children, title }) => React.createElement('div', { 'data-ui': name }, title ?? null, children) : undefined });
  const studio = {
    apiVersion: 1,
    plugin: { id: 'human-creator', version: '0.1.0', title: 'Human Creator' },
    React, ui,
    components: {
      NativeViewport: ({ label }) => React.createElement('div', { 'data-viewport': label }),
      AssetReferencePicker: () => React.createElement('div', { 'data-picker': '' }),
    },
    parts: { replace: (part, id, render) => { parts.push({ part, id, render }); return { dispose() {} }; } },
    invoke: (method, params) => { calls.push([method, params]); return new Promise(() => {}); },
    nativeConnected: () => false,
    events: { on: () => ({ dispose() {} }) },
    log: { info() {}, warn() {}, error() {} },
    ...overrides,
  };
  return { studio, parts, calls };
}

test('bundle carries no Studio-owned module', () => {
  const owned = ['/bridge.ts', '/ui/', '/nativeOverlay.ts', '/SpectraDockViewport', '/AssetReferencePicker', '/mock.ts', '/pluginHost.ts'];
  assert.deepEqual(inputs.filter(p => owned.some(o => p.includes(o))), []);
  assert.ok(inputs.includes('apps/studio-web/src/panels/generated/HumanCreatorPanel.tsx'));
});

test('activate replaces the two built-in windows and they render', async () => {
  const plugin = await import(bundle);
  assert.equal(plugin.HUMAN_CREATOR_API, 1);
  const { studio, parts } = fakeStudio();
  plugin.activate(studio);
  assert.deepEqual(parts.map(p => p.part).sort(), ['window.human_appearance', 'window.human_creator']);
  for (const { part, render } of parts) {
    const html = renderToStaticMarkup(render({ panel: part.slice(7), projectPath: '/project' }, null));
    assert.ok(html.length > 100, part + ' rendered ' + html.length + ' characters');
  }
});

test('a Studio without plugin components is refused', async () => {
  const plugin = await import(bundle);
  const { studio } = fakeStudio({ components: undefined });
  assert.throws(() => plugin.activate(studio), /Studio 4\.1\.0/);
});
