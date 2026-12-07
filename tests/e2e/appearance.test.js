const { _electron: electron } = require('playwright');
const { test, expect } = require('@playwright/test');
const path = require('path');

test('persists and reverses the glass theme on an offline catalog fixture', async ({}, testInfo) => {
  const args = [
    path.join(__dirname, 'fixtures/appearance-main.js'),
    `--user-data-dir=${testInfo.outputPath('profile')}`,
  ];
  let app = await electron.launch({ args });

  async function settingsWindow() {
    const pending = app.waitForEvent('window');
    await app.evaluate(() => {
      global.appContext.getManager('window').createSettingsWindow();
    });
    const settings = await pending;
    await settings.waitForURL('**/settings/index.html');
    return settings;
  }

  try {
    let catalog = await app.firstWindow();
    await catalog.waitForURL('https://www.netflix.com/browse');
    let header = catalog.locator('.main-header');
    await expect(header).toHaveCSS('border-radius', '20px');
    await expect(header).toHaveCSS('backdrop-filter', 'blur(6px)');
    const genreNav = catalog.getByRole('navigation', { name: 'Explorer par genre' });
    const action = genreNav.getByRole('link', { name: 'Action', exact: true });
    await expect(action).toHaveAttribute('href', '/browse/genre/1365');
    await expect(
      catalog.locator('.billboard-row + #netflix-linux-genres + .carousel-row')
    ).toHaveCount(1);

    let settings = await settingsWindow();
    await settings.getByLabel('Reduced effects').check();
    await expect(header).toHaveCSS('backdrop-filter', 'none');
    await expect(header).toHaveCSS('border-radius', '20px');
    await catalog.evaluate(() => history.pushState(null, '', '/search'));
    await expect(header).toHaveCSS('border-radius', '20px');
    await expect(genreNav).toHaveCount(0);
    await catalog.evaluate(() => history.pushState(null, '', '/browse'));
    await expect(genreNav).toHaveCount(1);

    await catalog.evaluate(() => {
      const mount = document.getElementById('appMountPoint');
      mount.outerHTML =
        '<div id="appMountPoint"><main><section><h2>Suggestions</h2></section></main></div>';
    });
    await expect(genreNav.getByRole('link')).toHaveCount(9);

    await settings.getByLabel('Glass theme').uncheck();
    await expect(header).toHaveCSS('border-radius', '0px');
    await expect(genreNav.getByRole('link')).toHaveCount(9);
    await app.close();
    app = await electron.launch({ args });

    catalog = await app.firstWindow();
    header = catalog.locator('.main-header');
    await expect(header).toHaveCSS('border-radius', '0px');
    settings = await settingsWindow();
    await expect(settings.getByLabel('Glass theme')).not.toBeChecked();
    await expect(settings.getByLabel('Reduced effects')).toBeChecked();
    await settings.getByLabel('Glass theme').check();
    await expect(header).toHaveCSS('border-radius', '20px');
    await catalog.getByRole('link', { name: 'Action', exact: true }).click();
    await catalog.waitForURL('https://www.netflix.com/browse/genre/1365');
    await expect(catalog.locator('#netflix-linux-genres')).toHaveCount(0);
    await catalog.goto('https://outside.test/browse');
    await expect(header).toHaveCSS('border-radius', '0px');
    await expect(catalog.locator('#netflix-linux-genres')).toHaveCount(0);
  } finally {
    await app.close();
  }
});
