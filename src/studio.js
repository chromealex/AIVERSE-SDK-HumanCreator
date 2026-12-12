// The Studio objects the bundled Human Creator sources use. tools/build.mjs points React, the bridge, the UI
// kit and the shared Studio components at the live bindings below, filled here from activate(studio), so the
// plugin never carries a second copy of anything that holds Studio page state.
import { __bind as bindReact } from 'studio:react';
import { __bind as bindJsx } from 'studio:react/jsx-runtime';
import { __bind as bindUi } from 'studio:ui';
import { __bind as bindBridge } from 'studio:bridge';
import { __bind as bindViewport } from 'studio:NativeViewport';
import { __bind as bindPicker } from 'studio:AssetReferencePicker';

export function bindStudio(studio) {
  bindReact(studio.React);
  bindJsx(studio.React);
  bindUi(studio.ui);
  bindBridge({
    invoke: (method, params) => studio.invoke(method, params),
    nativeConnected: () => studio.nativeConnected(),
    onNativeEvent: listener => { const d = studio.events.on(listener); return () => d.dispose(); },
  });
  bindViewport({}, studio.components.NativeViewport);
  bindPicker({}, studio.components.AssetReferencePicker);
}
