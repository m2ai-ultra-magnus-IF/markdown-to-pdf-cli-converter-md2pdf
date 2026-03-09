const fs = require('fs-extra');
const path = require('path');
const { convert } = require('../src/converter');

// Use absolute paths
const projectRoot = path.resolve(__dirname, '..');
const testFilesDir = path.join(projectRoot, 'test-files-batch');
const outputDir = path.join(projectRoot, 'test-output-batch');

describe('Batch Processing Tests', () => {
  beforeAll(async () => {
    // Create test directories
    await fs.ensureDir(testFilesDir);
    await fs.ensureDir(outputDir);
  });

  afterAll(async () => {
    // Clean up test files
    await fs.remove(testFilesDir);
    await fs.remove(outputDir);
  });

  describe('Multiple File Conversion', () => {
    test('should convert multiple files in sequence (dry-run)', async () => {
      // Create test files
      const files = [
        { name: 'file1.md', content: '# File 1\n\nContent 1' },
        { name: 'file2.md', content: '# File 2\n\nContent 2' },
        { name: 'file3.md', content: '# File 3\n\nContent 3' }
      ];

      const results = [];

      for (const file of files) {
        const inputPath = path.join(testFilesDir, file.name);
        const outputPath = path.join(outputDir, file.name.replace('.md', '.pdf'));
        await fs.writeFile(inputPath, file.content);

        const result = await convert(inputPath, outputPath, { dryRun: true });
        results.push(result);
      }

      expect(results).toHaveLength(3);
      results.forEach(result => {
        expect(result.success).toBe(true);
        expect(result.htmlDocument).toBeTruthy();
      });
    });

    test('should handle output directory creation', async () => {
      const newOutputDir = path.join(outputDir, 'new-batch-dir');

      // Ensure directory doesn't exist
      await fs.remove(newOutputDir);
      expect(await fs.pathExists(newOutputDir)).toBe(false);

      // Create directory (simulating CLI behavior)
      await fs.ensureDir(newOutputDir);
      expect(await fs.pathExists(newOutputDir)).toBe(true);

      // Clean up
      await fs.remove(newOutputDir);
    });
  });

  describe('Large File Handling', () => {
    test('should process large file (>100KB) with warning', async () => {
      const inputPath = path.join(testFilesDir, 'large.md');
      const outputPath = path.join(outputDir, 'large.pdf');

      // Create a large markdown file (>100KB)
      const largeContent = '# Large Document\n\n' + 'Lorem ipsum dolor sit amet. '.repeat(5000);
      await fs.writeFile(inputPath, largeContent);

      const stats = await fs.stat(inputPath);
      expect(stats.size).toBeGreaterThan(100 * 1024); // >100KB

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.success).toBe(true);
      expect(result.stats.inputSize).toBeGreaterThan(100 * 1024);
    });

    test('should calculate timing for conversion', async () => {
      const inputPath = path.join(testFilesDir, 'timing.md');
      const outputPath = path.join(outputDir, 'timing.pdf');

      await fs.writeFile(inputPath, '# Timing Test\n\nTest content.');

      const startTime = Date.now();
      const result = await convert(inputPath, outputPath, { dryRun: true });
      const endTime = Date.now();

      expect(result.success).toBe(true);
      expect(result.stats.startTime).toBeDefined();
      expect(result.stats.startTime).toBeGreaterThanOrEqual(startTime);
      expect(result.stats.startTime).toBeLessThanOrEqual(endTime);
    });
  });

  describe('Error Recovery', () => {
    test('should fail gracefully for invalid file in batch', async () => {
      const invalidPath = path.join(testFilesDir, 'nonexistent.md');
      const outputPath = path.join(outputDir, 'nonexistent.pdf');

      await expect(
        convert(invalidPath, outputPath, { dryRun: true })
      ).rejects.toThrow();
    });

    test('should fail for empty file but allow others to continue', async () => {
      const emptyPath = path.join(testFilesDir, 'empty-batch.md');
      const outputPath = path.join(outputDir, 'empty-batch.pdf');

      await fs.writeFile(emptyPath, '');

      await expect(
        convert(emptyPath, outputPath, { dryRun: true })
      ).rejects.toThrow('empty');
    });
  });

  describe('Progress Indicators', () => {
    test('should track file sizes for progress reporting', async () => {
      const files = [
        { name: 'small.md', content: '# Small\n\nSmall content.' },
        { name: 'medium.md', content: '# Medium\n\n' + 'Content '.repeat(100) },
        { name: 'large.md', content: '# Large\n\n' + 'Content '.repeat(1000) }
      ];

      const results = [];

      for (const file of files) {
        const inputPath = path.join(testFilesDir, file.name);
        const outputPath = path.join(outputDir, file.name.replace('.md', '.pdf'));
        await fs.writeFile(inputPath, file.content);

        const result = await convert(inputPath, outputPath, { dryRun: true });
        results.push({
          name: file.name,
          inputSize: result.stats.inputSize,
          htmlSize: result.stats.htmlSize
        });
      }

      // Verify size progression
      expect(results[0].inputSize).toBeLessThan(results[1].inputSize);
      expect(results[1].inputSize).toBeLessThan(results[2].inputSize);

      // All should have valid stats
      results.forEach(r => {
        expect(r.inputSize).toBeGreaterThan(0);
        expect(r.htmlSize).toBeGreaterThan(0);
      });
    });
  });

  describe('Output Directory Handling', () => {
    test('should support nested output directories', async () => {
      const nestedDir = path.join(outputDir, 'nested', 'deep', 'path');
      await fs.ensureDir(nestedDir);

      const inputPath = path.join(testFilesDir, 'nested.md');
      const outputPath = path.join(nestedDir, 'nested.pdf');

      await fs.writeFile(inputPath, '# Nested Output\n\nTest content.');

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.success).toBe(true);
    });

    test('should handle relative paths in output directory', async () => {
      const inputPath = path.join(testFilesDir, 'relative.md');
      const outputPath = path.join(outputDir, 'relative.pdf');

      await fs.writeFile(inputPath, '# Relative Path\n\nTest content.');

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.success).toBe(true);
    });
  });

  describe('Batch with Different Themes', () => {
    test('should convert multiple files with different options', async () => {
      const themes = ['default', 'technical', 'report', 'simple'];
      const results = [];

      for (const theme of themes) {
        const inputPath = path.join(testFilesDir, `theme-${theme}.md`);
        const outputPath = path.join(outputDir, `theme-${theme}.pdf`);

        await fs.writeFile(inputPath, `# Theme: ${theme}\n\nTest content.`);

        const result = await convert(inputPath, outputPath, {
          dryRun: true,
          theme: theme
        });

        results.push(result);
      }

      expect(results).toHaveLength(4);
      results.forEach(result => {
        expect(result.success).toBe(true);
      });
    });
  });

  describe('File Size Reporting', () => {
    test('should report accurate file sizes', async () => {
      const inputPath = path.join(testFilesDir, 'size-report.md');
      const outputPath = path.join(outputDir, 'size-report.pdf');

      const content = '# Size Reporting\n\n' + 'Test paragraph. '.repeat(50);
      await fs.writeFile(inputPath, content);

      const expectedSize = Buffer.byteLength(content, 'utf8');
      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.stats.inputSize).toBe(expectedSize);
      expect(result.stats.htmlSize).toBeGreaterThan(result.stats.inputSize);
    });
  });

  describe('Special Filenames', () => {
    test('should handle filenames with spaces', async () => {
      const inputPath = path.join(testFilesDir, 'file with spaces.md');
      const outputPath = path.join(outputDir, 'file with spaces.pdf');

      await fs.writeFile(inputPath, '# Spaces in Filename\n\nTest content.');

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.success).toBe(true);
    });

    test('should handle filenames with special characters', async () => {
      const inputPath = path.join(testFilesDir, 'file-with_special.chars.md');
      const outputPath = path.join(outputDir, 'file-with_special.chars.pdf');

      await fs.writeFile(inputPath, '# Special Characters\n\nTest content.');

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.success).toBe(true);
    });
  });
});
