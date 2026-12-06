const initializeWidevine = require('../../../src/main/services/Widevine');

describe('Widevine initialization', () => {
  const id = 'widevine';
  let components;
  let logger;

  beforeEach(() => {
    components = {
      WIDEVINE_CDM_ID: id,
      status: jest.fn().mockReturnValue({ [id]: { version: '4.10.1.0' } }),
      whenReady: jest.fn().mockResolvedValue([{ id, version: '4.10.1.0' }]),
    };
    logger = { info: jest.fn(), warn: jest.fn(), debug: jest.fn() };
  });

  test('requests Widevine specifically and reports its installed version', async () => {
    await initializeWidevine(components, logger);
    expect(components.whenReady).toHaveBeenCalledWith([id]);
    expect(logger.info).toHaveBeenCalledWith('Widevine component available (4.10.1.0)');
  });

  test('continues when Castlabs rejects or the wait expires', async () => {
    components.whenReady.mockRejectedValueOnce({ errors: [{ detail: { id, status: 'failed' } }] });
    components.whenReady.mockReturnValueOnce(new Promise(() => {}));
    await initializeWidevine(components, logger);
    await initializeWidevine(components, logger, 0);
    expect(logger.warn).toHaveBeenNthCalledWith(
      1,
      'Widevine initialization failed (failed); startup will continue'
    );
    expect(logger.warn).toHaveBeenNthCalledWith(
      2,
      'Widevine installation still pending at startup timeout'
    );
    expect(logger.info).not.toHaveBeenCalled();
  });
});
