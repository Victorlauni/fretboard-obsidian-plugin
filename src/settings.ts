import { App, PluginSettingTab } from 'obsidian';
import type GuitarFretboardPlugin from './main';

export interface GuitarFretboardSettings {}

export const DEFAULT_SETTINGS: GuitarFretboardSettings = {};

export class GuitarFretboardSettingTab extends PluginSettingTab {
  plugin: GuitarFretboardPlugin;

  constructor(app: App, plugin: GuitarFretboardPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl('p', { text: 'No settings available yet.' });
  }
}
