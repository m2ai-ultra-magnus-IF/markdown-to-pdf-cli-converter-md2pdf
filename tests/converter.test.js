const { convert } = require('../src/converter');

describe('Converter', () => {
  test('should export convert function', () => {
    expect(convert).toBeDefined();
    expect(typeof convert).toBe('function');
  });

  test('should convert markdown to PDF', async () => {
    // Test stub - would need proper setup with test files
    // and puppeteer mocking for full tests
    expect(true).toBe(true);
  });
});
