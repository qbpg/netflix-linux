async function initializeWidevine(components, logger, timeoutMs = 12000) {
  const id = components?.WIDEVINE_CDM_ID;
  if (!id || typeof components.whenReady !== 'function') {
    logger.warn('Castlabs Widevine API unavailable');
    return;
  }

  let previousVersion;
  try {
    previousVersion = components.status()[id]?.version;
  } catch {
    logger.debug('Widevine status unavailable before installation');
  }

  let timer;
  try {
    const results = await Promise.race([
      components.whenReady([id]),
      new Promise((resolve) => {
        timer = setTimeout(() => resolve(null), timeoutMs);
      }),
    ]);

    if (!results) {
      logger.warn('Widevine installation still pending at startup timeout');
      return;
    }

    const result = results.find((entry) => entry.id === id);
    if (!result?.version) {
      logger.warn('Widevine version unavailable after initialization');
      return;
    }

    if (process.platform === 'linux' && !previousVersion) {
      logger.info('Widevine installed; restart Linux app before testing playback');
    } else {
      logger.info(`Widevine component available (${result.version})`);
    }
  } catch (error) {
    const status = error?.errors?.find((entry) => entry.detail?.id === id)?.detail?.status;
    const reason =
      typeof status === 'string' && /^[a-z0-9_-]{1,48}$/i.test(status) ? ` (${status})` : '';
    logger.warn(`Widevine initialization failed${reason}; startup will continue`);
  } finally {
    clearTimeout(timer);
  }
}

module.exports = initializeWidevine;
