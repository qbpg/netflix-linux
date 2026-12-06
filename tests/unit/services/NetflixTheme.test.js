const { EventEmitter } = require('events');
const {
  NetflixTheme,
  isThemePage,
  getPreferences,
} = require('../../../src/main/services/NetflixTheme');

describe('NetflixTheme', () => {
  let contents;
  let ctx;
  let theme;
  let url;
  let preferences;

  beforeEach(() => {
    url = 'https://www.netflix.com/browse';
    preferences = undefined;
    contents = Object.assign(new EventEmitter(), {
      getURL: () => url,
      isDestroyed: () => false,
      executeJavaScriptInIsolatedWorld: jest.fn().mockResolvedValue(undefined),
      insertCSS: jest.fn().mockResolvedValue('inserted'),
      removeInsertedCSS: jest.fn().mockResolvedValue(undefined),
    });
    ctx = { store: { get: () => preferences }, logger: { debug: jest.fn() } };
    theme = new NetflixTheme(ctx, contents);
  });

  test.each([
    ['https://www.netflix.com/fr/browse/my-list', true],
    ['https://netflix.com/search?q=title', true],
    ['https://www.netflix.com/title/123', true],
    ['https://www.netflix.com/ManageProfiles', true],
    ['https://www.netflix.com/watch/123', false],
    ['https://www.netflix.com/login', false],
    ['https://www.netflix.com.evil.example/browse', false],
    ['https://other.example/browse', false],
    ['http://www.netflix.com/browse', false],
    ['https://www.netflix.com:444/browse', false],
    ['file:///browse', false],
  ])('limits theming for %s', (value, allowed) => {
    expect(isThemePage(value)).toBe(allowed);
  });

  test('applies once across same-page navigation, then reinserts after a new document', async () => {
    contents.emit('dom-ready');
    await theme.refresh();
    url = 'https://www.netflix.com/search';
    contents.emit('did-navigate-in-page', {}, url, true);
    await theme.refresh();
    expect(contents.insertCSS).toHaveBeenCalledTimes(1);

    contents.emit('did-navigate');
    contents.emit('dom-ready');
    await theme.refresh();
    expect(contents.insertCSS).toHaveBeenCalledTimes(2);
    expect(contents.removeInsertedCSS).not.toHaveBeenCalled();
  });

  test('replaces its stylesheet in reduced mode and removes it when disabled', async () => {
    contents.emit('dom-ready');
    await theme.refresh();
    expect(contents.insertCSS.mock.calls[0][0]).toContain('backdrop-filter');

    preferences = { enabled: true, reducedEffects: true };
    await theme.refresh();
    expect(contents.removeInsertedCSS).toHaveBeenCalledTimes(1);
    expect(contents.insertCSS.mock.calls[1][0]).not.toContain('backdrop-filter');
    expect(getPreferences(ctx.store)).toEqual(preferences);

    preferences = { enabled: false, reducedEffects: true };
    await theme.refresh();
    expect(contents.removeInsertedCSS).toHaveBeenCalledTimes(2);
    expect(contents.insertCSS).toHaveBeenCalledTimes(2);
    expect(getPreferences(ctx.store)).toEqual(preferences);
  });

  test('removes its stylesheet on entering the player and skips untrusted origins', async () => {
    contents.emit('dom-ready');
    await theme.refresh();
    url = 'https://www.netflix.com/watch/123';
    contents.emit('did-navigate-in-page', {}, url, true);
    await theme.pending;
    expect(contents.removeInsertedCSS).toHaveBeenCalledWith('inserted');
    expect(contents.insertCSS).toHaveBeenCalledTimes(1);

    url = 'https://example.test/browse';
    contents.emit('did-navigate');
    contents.emit('dom-ready');
    await theme.pending;
    expect(contents.insertCSS).toHaveBeenCalledTimes(1);
  });
});
