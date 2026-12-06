const GENRES = [
  [1365, 'Action', 'Action', 'action'],
  [6548, 'Comédies', 'Comedies', 'comedy'],
  [5763, 'Drames', 'Dramas', 'drama'],
  [8933, 'Thrillers', 'Thrillers', 'thriller'],
  [1492, 'Science-fiction', 'Sci-fi', 'science-fiction'],
  [8711, 'Horreur', 'Horror', 'horror'],
  [6839, 'Documentaires', 'Documentaries', 'documentary'],
  [7424, 'Animés', 'Anime', 'anime'],
  [783, 'En famille', 'Family', 'family'],
];

// Serialized into a dedicated isolated world by NetflixTheme.
function updateGenres(show, genres) {
  globalThis.netflixGenreCleanup?.();
  if (
    !show ||
    !['https://www.netflix.com', 'https://netflix.com'].includes(location.origin) ||
    !/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?browse\/?$/i.test(location.pathname)
  ) {
    return;
  }

  const root = document.getElementById('appMountPoint') || document.querySelector('main');
  if (!root) return;

  const isFrench = /^fr\b/i.test(document.documentElement.lang || navigator.language);
  const nav = document.createElement('nav');
  nav.id = 'netflix-linux-genres';
  nav.setAttribute('aria-label', isFrench ? 'Explorer par genre' : 'Browse by genre');
  const rail = document.createElement('div');
  rail.className = 'netflix-linux-genre-rail';
  nav.append(rail);

  for (const [id, french, english, genre] of genres) {
    const link = document.createElement('a');
    link.href = `/browse/genre/${id}`;
    link.textContent = isFrench ? french : english;
    link.dataset.genre = genre;
    rail.append(link);
  }

  const heroSelector = '.billboard-row, [data-uia="billboard-row"]';
  const catalogSelector =
    '[data-uia="browse-page-sections"], .branded-hub-page-sections, .lolomo, [data-uia="lolomo"]';
  const rowSelector =
    'section.carousel-row, [data-uia^="carousel-row-section-"], .lolomoRow, [data-uia="lolomo-row"]';
  let observedParent;
  let frame;
  const observer = new MutationObserver(() => {
    if (!nav.isConnected && frame === undefined) frame = requestAnimationFrame(place);
  });
  const initialTimeout = setTimeout(() => {
    if (!nav.isConnected) observer.disconnect();
  }, 6000);

  function place() {
    frame = undefined;
    const catalog = root.querySelector(catalogSelector);
    if (!catalog || nav.isConnected) return;
    const hero = catalog.querySelector(heroSelector);
    const firstRow = [...catalog.querySelectorAll(rowSelector)].find(
      (row) =>
        !row.matches(heroSelector) &&
        !row.querySelector(heroSelector) &&
        (!hero || Boolean(hero.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING))
    );
    if (firstRow) firstRow.before(nav);
    else if (hero) hero.after(nav);
    if (!nav.isConnected) return;

    clearTimeout(initialTimeout);
    if (observedParent !== nav.parentElement) {
      observer.disconnect();
      observedParent = nav.parentElement;
      observer.observe(observedParent, { childList: true });
    }
  }

  observer.observe(root, { childList: true, subtree: true });
  globalThis.netflixGenreCleanup = () => {
    observer.disconnect();
    clearTimeout(initialTimeout);
    if (frame !== undefined) cancelAnimationFrame(frame);
    nav.remove();
    delete globalThis.netflixGenreCleanup;
  };
  place();
}

module.exports = { GENRES, updateGenres };
