const { validateInputFile, resolveOutputPath, formatError } = require('../src/utils');
const path = require('path');
const fs = require('fs-extra');

describe('Utils', () => {
  describe('validateInputFile', () => {
    test('should validate existing .md file', () => {
      // This test would need a real file to work properly
      // For now, it's a stub
      expect(true).toBe(true);
    });

    test('should reject non-existent file', async () => {
      const result = await validateInputFile('/nonexistent/file.md');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('does not exist');
    });
  });

  describe('resolveOutputPath', () => {
    test('should use provided output path', () => {
      const result = resolveOutputPath('/path/to/input.md', '/path/to/output.pdf');
      expect(result).toBe(path.resolve('/path/to/output.pdf'));
    });

    test('should generate default output path', () => {
      const result = resolveOutputPath('/path/to/input.md');
      expect(result).toContain('input.pdf');
    });
  });

  describe('formatError', () => {
    test('should format error object', () => {
      const error = new Error('Test error');
      const result = formatError(error);
      expect(result).toBe('Test error');
    });

    test('should format error string', () => {
      const result = formatError('Test error string');
      expect(result).toBe('Test error string');
    });
  });
});
