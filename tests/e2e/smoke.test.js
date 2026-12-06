const { _electron: electron } = require('playwright');
const { test, expect } = require('@playwright/test');
const path = require('path');
const { spawnSync } = require('child_process');

function supportsPlaywrightElectronLaunch() {
  const electronBinary = require('electron');
  const probe = spawnSync(electronBinary, ['--remote-debugging-port=0', '--version'], {
    encoding: 'utf8',
    timeout: 10000,
  });

  const stderr = `${probe.stderr || ''} ${probe.stdout || ''}`.toLowerCase();
  return probe.status === 0 || !stderr.includes('bad option: --remote-debugging-port=0');
}

const canLaunchElectronWithPlaywright = supportsPlaywrightElectronLaunch();

test.describe('Smoke Tests', () => {
  test.skip(
    !canLaunchElectronWithPlaywright,
    'Installed Electron build does not support Playwright remote debugging launch flags.'
  );

  let app;
  let window;

  test.beforeEach(async ({}, testInfo) => {
    app = await electron.launch({
      args: [
        path.join(__dirname, '../../src/main/index.js'),
        `--user-data-dir=${testInfo.outputPath('profile')}`,
      ],
      env: {
        ...process.env,
        NODE_ENV: 'test',
      },
    });

    window = await app.firstWindow();
    await window.waitForLoadState('domcontentloaded');
  });

  test.afterEach(async () => {
    if (app) await app.close();
    app = undefined;
  });

  test('should launch and load Netflix', async () => {
    await window.waitForURL(/^https:\/\/(?:www\.)?netflix\.com\//, { timeout: 30000 });

    const title = await window.title();
    expect(title).toContain('Netflix');
  });

  async function openSettings() {
    const opened = app.waitForEvent('window');
    await app.evaluate(({ Menu, BrowserWindow }) => {
      const controls = Menu.getApplicationMenu().items.find((item) => item.label === 'Controls');
      const settings = controls.submenu.items.find((item) => item.label === 'Settings…');
      settings.click(undefined, BrowserWindow.getAllWindows()[0]);
    });
    const settings = await opened;
    await settings.waitForURL('**/settings/index.html');
    return settings;
  }

  test('should open settings window', async ({}, testInfo) => {
    const settingsWindow = await openSettings();
    expect(await app.windows()).toHaveLength(2);
    await expect(
      settingsWindow.getByRole('heading', { name: 'Settings', exact: true })
    ).toBeVisible();
    await expect(settingsWindow.getByLabel('Glass theme')).toBeChecked();
    await settingsWindow.screenshot({ path: testInfo.outputPath('reglages-netflix.png') });
  });

  test('should toggle Discord RPC setting', async () => {
    const settingsWindow = await openSettings();
    const checkbox = settingsWindow.locator('#discordEnabled');
    await expect(checkbox).toBeChecked();
    await checkbox.click();
    await expect(checkbox).not.toBeChecked();
  });
});
