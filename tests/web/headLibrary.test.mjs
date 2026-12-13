import test from 'node:test';
import assert from 'node:assert/strict';
import { libraryPath, libraryFiles, headRecipe } from '../../src/web/panels/headLibrary.ts';

test('library paths come from content or from a vivid asset pack', () => {
  assert.deepEqual(libraryPath('VividHeads/Female/ama-portrait.gltf'), { path: 'VividHeads/Female/ama-portrait.gltf', pack: null });
  assert.deepEqual(libraryPath('packs/vivid-actors/VividActors/Female/ama-curls.gltf'), { path: 'VividActors/Female/ama-curls.gltf', pack: 'vivid-actors' });
  for (const other of ['packs/vivid-actors/looks/ama.json', 'Models/VividHeads/x.gltf', 'packs/Bad Id/VividHeads/x.gltf', 'packs/x/y/VividHeads/z.gltf'])
    assert.equal(libraryPath(other), null, other);
});

test('the project copy wins over a pack, and packs resolve in a stable order', () => {
  const files = libraryFiles([
    { path: 'packs/vivid-heads/VividHeads/Male/clay.gltf', guid: 'pack-b' },
    { path: 'packs/a-heads/VividHeads/Male/clay.gltf', guid: 'pack-a' },
    { path: 'packs/vivid-actors/VividActors/Female/ama-curls.gltf', guid: 'actor' },
    { path: 'VividActors/Female/ama-curls.gltf', guid: 'own' },
    { path: 'packs/vivid-actors/looks/ama.json', guid: 'look' },
    { path: 'VividHeads/Female/clay.gltf' },
  ]);
  assert.deepEqual(files, { 'VividHeads/Male/clay.gltf': 'pack-a', 'VividActors/Female/ama-curls.gltf': 'own' });
  // headRecipe paths stay library paths, so the lookup works for both sources.
  assert.equal(files[headRecipe('Female', 'ama', 'iris', 0, 'curls', true).path], 'own');
});
