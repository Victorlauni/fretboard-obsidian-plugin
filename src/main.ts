import { Plugin } from 'obsidian';
import { GuitarFretboardSettings, DEFAULT_SETTINGS, GuitarFretboardSettingTab } from './settings';
import { renderFretboard } from './fretboard/renderer';
import { fretboardLivePreviewExtension } from './fretboard/live-preview';

export default class GuitarFretboardPlugin extends Plugin {
  settings: GuitarFretboardSettings;

  async onload() {
    await this.loadSettings();

    this.registerMarkdownCodeBlockProcessor('fretboard', (source, el) => {
      renderFretboard(source, el);
    });

    this.registerEditorExtension([fretboardLivePreviewExtension]);

    this.addSettingTab(new GuitarFretboardSettingTab(this.app, this));
  }

  onunload() {}

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<GuitarFretboardSettings>);
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}
