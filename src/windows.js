// The windows this plugin takes over: Studio window kind -> bundled panel (engine sources pinned in engine.lock.json).
import HumanCreatorPanel from 'engine:panels/generated/HumanCreatorPanel';
import HumanAppearancePanel from 'engine:panels/generated/HumanAppearancePanel';

export function windows() {
  return { human_creator: HumanCreatorPanel, human_appearance: HumanAppearancePanel };
}
