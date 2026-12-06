const { ipcMain } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');
const setupAppearanceHandlers = require('../../../src/main/handlers/appearance');

jest.mock('electron', () => ({ ipcMain: { handle: jest.fn() } }));

test('only the settings main frame can persist boolean appearance preferences', async () => {
  const mainFrame = {
    url: pathToFileURL(path.resolve('src/renderer/windows/settings/index.html')).href,
  };
  const webContents = { mainFrame };
  const manager = {
    getWindow: () => ({ webContents }),
    refreshNetflixAppearance: jest.fn(),
  };
  const values = new Map();
  setupAppearanceHandlers({ store: values, getManager: () => manager });
  const handlers = Object.fromEntries(ipcMain.handle.mock.calls);
  const get = handlers['appearance:get'];
  const set = handlers['appearance:set'];
  const allowed = { sender: webContents, senderFrame: mainFrame };
  const preferences = { enabled: false, reducedEffects: true };

  expect(get(allowed)).toEqual({ enabled: true, reducedEffects: false });
  await expect(set({ ...allowed, senderFrame: { ...mainFrame } }, preferences)).rejects.toThrow(
    'Unauthorized'
  );
  await expect(set({ ...allowed, sender: {} }, preferences)).rejects.toThrow('Unauthorized');
  await expect(set(allowed, { ...preferences, enabled: 1 })).rejects.toThrow('Invalid');
  expect(values.size).toBe(0);

  await expect(set(allowed, preferences)).resolves.toEqual(preferences);
  expect(get(allowed)).toEqual(preferences);
  expect(manager.refreshNetflixAppearance).toHaveBeenCalledTimes(1);
});
