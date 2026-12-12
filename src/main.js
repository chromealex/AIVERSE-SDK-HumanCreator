// Human Creator plugin for AIVERSE Studio (aiverse-studio-plugin-1, trusted).
// activate(studio) binds the bundle to Studio's own React, UI kit, bridge and shared components (src/studio.js),
// then registers the Character Creator and VIVID Appearance windows declared in plugin.json (contributes.windows):
// panels plugin:human-creator/creator and plugin:human-creator/appearance. Studio removes them when the plugin stops.
import './web/ui-page.css';
import { bindStudio } from './studio.js';
import { windows } from './windows.js';
import { HUMAN_CREATOR_API_VERSION } from './web/humanCreatorApi';

export const HUMAN_CREATOR_API = HUMAN_CREATOR_API_VERSION;

export function activate(studio) {
  if (studio.apiVersion !== 1 || !studio.components) throw new Error('Human Creator needs Studio plugin API 1 with components (Studio 4.1.0 or newer).');
  bindStudio(studio);
  const h = studio.React.createElement;
  for (const [id, Panel] of Object.entries(windows())) {
    studio.windows.register(id, props => h(Panel, { snapshot: { project: { path: props.projectPath ?? '' } } }));
  }
  studio.log.info('Human Creator ' + studio.plugin.version + ' active');
}

export function deactivate() {}
