// The cloudchamber theme. `astryx experimental theme editor` wrote this file once and never changes it again.
// The checked settings live in cloudchamber.settings.json and the generated cloudchamber.settings.ts;
// change them with `astryx experimental theme editor set cloudchamber ...`. Add your own changes below: they win over the settings.
import {defineTheme} from '@astryxdesign/core/theme';
import {cloudchamberSettings} from './cloudchamber.settings';

export const cloudchamberTheme = defineTheme({
  extends: cloudchamberSettings,
  name: 'cloudchamber',
});
