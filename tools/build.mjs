// Builds the plugin bundle (build/plugin/main.js + main.css). The Human Creator windows live in src/web (same layout
// as apps/studio-web/src in AIVERSE). The few Studio helpers they import (clipboard, asset kinds, dock events) are
// read from the engine revision pinned in engine.lock.json: AIVERSE_ROOT (a checkout at that revision) or
// build/engine/<revision> (tools/engine.py fetch).
//
// Studio-owned modules are not bundled. React, the bridge, the UI kit and the shared components (native viewport
// host, asset picker) become live bindings that src/studio.js fills from activate(studio), so the plugin runs on
// Studio's own copies (one React, one bridge, one InputFlow panel input, one native-overlay tracker).
//
// Usage: node tools/build.mjs [--discover] [--metafile build/meta.json]
//   --discover: skip the pin check and only list the engine files the bundle uses (tools/engine.py lock).
// Imports from src/web resolve locally first; a relative import with no local file is a Studio module: a run-time
// shim when it is in PROVIDED, otherwise the pinned engine file.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const discover = process.argv.includes('--discover');
const lock = existsSync(join(root, 'engine.lock.json')) ? JSON.parse(readFileSync(join(root, 'engine.lock.json'), 'utf8')) : { revision: 'local', files: [] };
if (discover && !process.env.AIVERSE_ROOT) { console.error('--discover needs AIVERSE_ROOT'); process.exit(1); }
const engine = process.env.AIVERSE_ROOT ? resolve(process.env.AIVERSE_ROOT) : join(root, 'build', 'engine', lock.revision);
const web = join(engine, 'apps', 'studio-web', 'src');
const local = join(root, 'src', 'web');
if (!existsSync(join(web, 'clipboard.ts'))) {
  console.error('Engine sources not found. Run `python3 tools/engine.py fetch` or set AIVERSE_ROOT to an AIVERSE checkout.');
  process.exit(1);
}

// Studio modules provided at run time: engine path (relative to apps/studio-web/src, no extension) -> shim name.
export const PROVIDED = {
  'bridge': 'bridge',
  'ui/index': 'ui',
  'ui': 'ui',
  'panels/SpectraDockViewport': 'NativeViewport',
  'components/AssetReferencePicker': 'AssetReferencePicker',
};

// Named imports of each provided module across the pinned sources, so each shim exports exactly those names.
function importedNames() {
  const names = { react: new Set(['createElement']), 'react/jsx-runtime': new Set(['jsx', 'jsxs', 'Fragment']), 'lucide-react': new Set() };
  for (const shim of new Set(Object.values(PROVIDED))) names[shim] = new Set();
  const re = /import\s+(type\s+)?(?:(\w+)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s*['"]([^'"]+)['"]/g;
  const walk = dir => readdirSync(dir).flatMap(n => statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : /\.tsx?$/.test(n) ? [join(dir, n)] : []);
  const pinned = discover ? walk(web) : lock.files.map(f => join(engine, f.path));
  const files = [...walk(local).map(f => [local, f]), ...pinned.map(f => [web, f])];
  for (const [base, path] of files) {
    const text = readFileSync(path, 'utf8');
    for (const m of text.matchAll(re)) {
      if (m[1]) continue;
      const spec = m[4];
      let key = spec === 'react' || spec === 'lucide-react' ? spec : null;
      if (!key && spec.startsWith('.')) {
        const target = relative(base, resolve(dirname(path), spec)).replace(/\\/g, '/').replace(/\.tsx?$/, '');
        key = PROVIDED[target] ?? null;
      }
      if (!key) continue;
      if (m[2]) names[key].add('default');
      for (const part of (m[3] ?? '').split(',')) {
        const name = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0].trim();
        if (name && !part.trim().startsWith('type ')) names[key].add(name);
      }
    }
  }
  return names;
}

// A shim exports live bindings filled by __bind(source): `source[name]` for named, the object or component for default.
function shim(names, source) {
  const list = [...names].filter(n => n !== 'default');
  const lets = list.length ? `export let ${list.join(', ')};\n` : '';
  const def = names.has('default') ? 'let __default;\nexport { __default as default };\n' : '';
  const assign = list.map(n => `${n} = source[${JSON.stringify(n)}];`).join(' ');
  return `${lets}${def}export function __bind(source, whole) { ${assign} ${names.has('default') ? '__default = whole ?? source;' : ''} }\n`;
}

const names = importedNames();
const jsxRuntime = `let React;
export let Fragment;
export function __bind(source) { React = source; Fragment = source.Fragment; }
export function jsx(type, props, key) {
  const { children, ...rest } = props ?? {};
  if (key !== undefined) rest.key = key;
  return children === undefined ? React.createElement(type, rest) : React.createElement(type, rest, children);
}
export const jsxs = jsx;
`;
// lucide-react calls React.forwardRef while its module loads, before activate(studio) has bound React. The icons
// come instead from the React-free `lucide` data and become components that create their SVG at render time.
const icons = [...names['lucide-react']];
const lucideReact = `import { createElement } from 'studio:react';
import { ${icons.map(n => `${n} as __${n}`).join(', ')} } from 'lucide';
const camel = attrs => Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k.replace(/-([a-z])/g, (_, c) => c.toUpperCase()), v]));
function icon(node, name) {
  const [, svg, children] = node;
  const Icon = ({ color = 'currentColor', size = 24, strokeWidth = 2, className = '', ...rest }) =>
    createElement('svg', { ...camel(svg), width: size, height: size, stroke: color, strokeWidth,
      className: ['lucide', className].filter(Boolean).join(' '), ...rest },
      ...children.map(([tag, attrs], i) => createElement(tag, { key: i, ...camel(attrs) })));
  Icon.displayName = name;
  return Icon;
}
${icons.map(n => `export const ${n} = icon(__${n}, '${n}');`).join('\n')}
`;
const virtual = {
  'lucide-react': lucideReact,
  'react': shim(names.react, null),
  'react/jsx-runtime': jsxRuntime,
  ...Object.fromEntries([...new Set(Object.values(PROVIDED))].map(s => [s, shim(names[s], null)])),
};

const allowed = new Set(lock.files.map(f => f.path));
// Suppress source location comments when Studio and the SDK use separate checkouts.
const result = await esbuild.build({
  entryPoints: [join(root, 'src', 'main.js')],
  bundle: true, format: 'esm', jsx: 'automatic', target: 'es2022', minifyWhitespace: true, legalComments: 'none',
  outfile: join(root, 'build', 'plugin', 'main.js'), metafile: true, logLevel: 'warning', logLimit: 0,
  loader: { '.css': 'css', '.svg': 'dataurl', '.png': 'dataurl' },
  plugins: [{
    name: 'aiverse-studio',
    setup(b) {
      b.onResolve({ filter: /^(react|react\/jsx-runtime|lucide-react)$/ }, a => ({ path: a.path, namespace: 'studio' }));
      b.onResolve({ filter: /^studio:/ }, a => ({ path: a.path.slice(7), namespace: 'studio' }));
      b.onResolve({ filter: /^\./ }, a => {
        const base = a.importer.startsWith(local) ? local : a.importer.startsWith(web) ? web : null;
        if (!base) return undefined;
        const target = relative(base, resolve(a.resolveDir, a.path)).replace(/\\/g, '/').replace(/\.tsx?$/, '');
        if (PROVIDED[target]) return { path: PROVIDED[target], namespace: 'studio' };
        if (base === web) return undefined;
        const found = ['', '.ts', '.tsx'].map(ext => join(local, target + ext)).find(f => existsSync(f) && statSync(f).isFile());
        if (found) return { path: found };
        const studio = ['.ts', '.tsx'].map(ext => join(web, target + ext)).find(existsSync);
        return studio ? { path: studio } : { errors: [{ text: `${a.path}: neither in src/web nor a pinned Studio file` }] };
      });
      b.onLoad({ filter: /.*/, namespace: 'studio' }, a => ({ contents: virtual[a.path], loader: 'js', resolveDir: root }));
    },
  }],
});

// Every engine file in the bundle must be pinned, and every pinned file used: the lock is the bundle's source list.
const inputs = Object.keys(result.metafile.inputs).map(p => resolve(root, p))
  .filter(p => p.startsWith(engine)).map(p => relative(engine, p).replace(/\\/g, '/'));
const unpinned = inputs.filter(p => !allowed.has(p));
const unused = [...allowed].filter(p => !inputs.includes(p));
if (!discover && (unpinned.length || unused.length)) {
  if (unpinned.length) console.error('Engine files bundled but not in engine.lock.json:\n  ' + unpinned.join('\n  '));
  if (unused.length) console.error('Pinned engine files not used by the bundle:\n  ' + unused.join('\n  '));
  console.error('Update the lock with `python3 tools/engine.py lock` after reviewing the change.');
  process.exit(1);
}
mkdirSync(join(root, 'build'), { recursive: true });
writeFileSync(join(root, 'build', 'inputs.json'), JSON.stringify(inputs.sort(), null, 1) + '\n');
const i = process.argv.indexOf('--metafile');
if (i > 0) writeFileSync(resolve(process.argv[i + 1]), JSON.stringify(result.metafile));
console.log(`built build/plugin/main.js: ${Object.keys(result.metafile.inputs).filter(p => resolve(root, p).startsWith(local)).length} plugin files, ${inputs.length} pinned Studio files at ${lock.revision.slice(0, 12)}`);
