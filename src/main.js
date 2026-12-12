// Human Creator plugin for AIVERSE Studio (aiverse-studio-plugin-1, trusted).
// activate(studio) binds the bundle to Studio's own React, UI kit, bridge and shared components
// (src/studio.js), then puts the bundled Character Creator and VIVID Appearance windows in place of the
// built-in ones through Studio's part overrides. Everything it adds is removed when the plugin stops,
// and Studio's built-in windows come back.
import { bindStudio } from './studio.js';
import { windows } from './windows.js';

export const HUMAN_CREATOR_API = 1;   // apps/studio-web/src/humanCreatorApi.ts HUMAN_CREATOR_API_VERSION

export function activate(studio) {
  if (studio.apiVersion !== 1 || !studio.components) throw new Error('Human Creator needs Studio plugin API 1 with components (Studio 4.1.0 or newer).');
  bindStudio(studio);
  const h = studio.React.createElement;
  for (const [kind, Panel] of Object.entries(windows())) {
    studio.parts.replace('window.' + kind, 'human-creator.' + kind, props =>
      h(Panel, { snapshot: { project: { path: props.projectPath ?? '' } } }));
  }
  studio.log.info('Human Creator ' + studio.plugin.version + ' active');
}

export function deactivate() {}
