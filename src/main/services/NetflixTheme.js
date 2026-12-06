const fs = require('fs');
const path = require('path');
const { GENRES, updateGenres } = require('../../renderer/netflix/genres');

const ORIGINS = new Set(['https://www.netflix.com', 'https://netflix.com']);
const CATALOG_PATH =
  /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:browse|search|title|profiles|ManageProfiles)(?:\/|$)/i;
const HOME_PATH = /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?browse\/?$/i;
const GENRE_WORLD = 1010;
const PREFERENCE_KEY = 'netflixAppearance';

function isThemePage(value) {
  try {
    const url = new URL(value);
    return (
      !url.username && !url.password && ORIGINS.has(url.origin) && CATALOG_PATH.test(url.pathname)
    );
  } catch {
    return false;
  }
}

function getPreferences(store) {
  const saved = store.get(PREFERENCE_KEY);
  return {
    enabled: saved?.enabled !== false,
    reducedEffects: saved?.reducedEffects === true,
  };
}

class NetflixTheme {
  constructor(ctx, contents) {
    this.ctx = ctx;
    this.contents = contents;
    this.current = null;
    this.showGenres = false;
    this.document = null;
    this.pending = Promise.resolve();
    this.refreshRequested = false;
    this.refreshing = false;
    this.styles = new Map();

    contents.on('did-navigate', () => {
      this.document = null;
      this.current = null;
      this.showGenres = false;
    });
    contents.on('dom-ready', () => {
      this.document = {};
      this.refresh();
    });
    contents.on('did-navigate-in-page', (_event, _url, isMainFrame) => {
      if (isMainFrame) this.refresh();
    });
    contents.once('destroyed', () => {
      this.document = null;
      this.current = null;
      this.styles.clear();
    });
  }

  refresh() {
    this.refreshRequested = true;
    if (!this.refreshing) {
      this.refreshing = true;
      this.pending = this.applyPendingRefresh();
    }
    return this.pending;
  }

  async applyPendingRefresh() {
    try {
      while (this.refreshRequested) {
        this.refreshRequested = false;
        try {
          await this.apply();
        } catch {
          this.ctx.logger.debug('Could not update the Netflix theme');
        }
      }
    } finally {
      this.refreshing = false;
    }
  }

  desiredStyle() {
    const preferences = getPreferences(this.ctx.store);
    return preferences.enabled && isThemePage(this.contents.getURL())
      ? preferences.reducedEffects
        ? 'reduced'
        : 'glass'
      : null;
  }

  async apply() {
    const document = this.document;
    if (!document || this.contents.isDestroyed()) return;

    const mode = this.desiredStyle();
    const showGenres = Boolean(mode && HOME_PATH.test(new URL(this.contents.getURL()).pathname));
    if (showGenres !== this.showGenres) {
      await this.contents.executeJavaScriptInIsolatedWorld(GENRE_WORLD, [
        {
          code: `(${updateGenres})(${showGenres}, ${JSON.stringify(GENRES)})`,
        },
      ]);
      if (document !== this.document) return;
      this.showGenres = showGenres;
    }
    if ((this.current?.mode ?? null) === mode) return;

    if (this.current) {
      await this.contents.removeInsertedCSS(this.current.key);
      if (document !== this.document) return;
      this.current = null;
    }

    if (!mode || mode !== this.desiredStyle()) return;
    if (!this.styles.has(mode)) {
      const base = fs.readFileSync(
        path.join(__dirname, '../../renderer/netflix/glass.css'),
        'utf8'
      );
      const effects =
        mode === 'glass'
          ? fs.readFileSync(path.join(__dirname, '../../renderer/netflix/effects.css'), 'utf8')
          : '';
      this.styles.set(mode, `${base}\n${effects}`);
    }

    const key = await this.contents.insertCSS(this.styles.get(mode));
    if (document === this.document) this.current = { mode, key };
  }
}

module.exports = { NetflixTheme, getPreferences, isThemePage, PREFERENCE_KEY };
