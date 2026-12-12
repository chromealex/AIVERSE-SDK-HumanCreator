// The Studio windows this plugin contributes (plugin.json contributes.windows): window id -> panel.
import HumanCreatorPanel from './web/panels/generated/HumanCreatorPanel';
import HumanAppearancePanel from './web/panels/generated/HumanAppearancePanel';

export function windows() {
  return { creator: HumanCreatorPanel, appearance: HumanAppearancePanel };
}
