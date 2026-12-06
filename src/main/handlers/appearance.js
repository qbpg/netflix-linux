const { ipcMain } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');
const { getPreferences, PREFERENCE_KEY } = require('../services/NetflixTheme');

const settingsUrl = pathToFileURL(
  path.join(__dirname, '../../renderer/windows/settings/index.html')
).href;

function setupAppearanceHandlers(ctx) {
  function authorize(event) {
    const manager = ctx.getManager('window');
    const settings = manager?.getWindow('settings')?.webContents;
    if (
      !settings ||
      event.sender !== settings ||
      !event.senderFrame ||
      event.senderFrame !== settings.mainFrame ||
      event.senderFrame.url !== settingsUrl
    ) {
      throw new Error('Unauthorized appearance request');
    }
    return manager;
  }

  ipcMain.handle('appearance:get', (event) => {
    authorize(event);
    return getPreferences(ctx.store);
  });

  ipcMain.handle('appearance:set', async (event, preferences) => {
    const manager = authorize(event);
    if (
      !preferences ||
      typeof preferences !== 'object' ||
      Array.isArray(preferences) ||
      Object.keys(preferences).length !== 2 ||
      !Object.hasOwn(preferences, 'enabled') ||
      !Object.hasOwn(preferences, 'reducedEffects') ||
      typeof preferences.enabled !== 'boolean' ||
      typeof preferences.reducedEffects !== 'boolean'
    ) {
      throw new Error('Invalid appearance preferences');
    }
    ctx.store.set(PREFERENCE_KEY, {
      enabled: preferences.enabled,
      reducedEffects: preferences.reducedEffects,
    });
    await manager.refreshNetflixAppearance();
    return getPreferences(ctx.store);
  });
}

module.exports = setupAppearanceHandlers;
