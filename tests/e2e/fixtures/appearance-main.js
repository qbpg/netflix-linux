const { app, session } = require('electron');
const AppContext = require('../../../src/main/AppContext');
const WindowManager = require('../../../src/main/managers/WindowManager');
const { setupIpcHandlers } = require('../../../src/main/handlers');

app.whenReady().then(() => {
  const ctx = new AppContext();
  global.appContext = ctx;
  const manager = new WindowManager(ctx);
  ctx.registerManager('window', manager);
  const profiles = ctx.store.get('profiles');
  profiles.default.url = 'https://www.netflix.com/browse';
  ctx.store.set('profiles', profiles);

  session.fromPartition(profiles.default.partition).protocol.handle('https', () => {
    return new Response(
      '<!doctype html><html lang="fr"><meta charset="utf-8"><title>Catalog theme fixture</title>' +
        '<div class="pinning-header"><header class="main-header">Catalogue</header></div>' +
        '<main id="appMountPoint"><div class="branded-hub-page-sections" data-uia="browse-page-sections">' +
        '<div class="billboard-row"><h1>À la une</h1></div>' +
        '<section class="carousel-row" data-uia="carousel-row-section-1"><h2>Suggestions</h2></section></div></main></html>',
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  });
  setupIpcHandlers(ctx);
  ctx.setMainWindow(manager.createMainWindow());
});
