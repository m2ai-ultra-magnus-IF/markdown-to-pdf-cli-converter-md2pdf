const fs = require('fs-extra');
const path = require('path');
const { convert } = require('../src/converter');

// Use absolute paths
const projectRoot = path.resolve(__dirname, '..');
const testFilesDir = path.join(projectRoot, 'test-files');
const outputDir = path.join(projectRoot, 'test-output');

describe('Integration Tests', () => {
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

  describe('Dry Run Mode', () => {
    test('should validate simple markdown without Chrome', async () => {
      const inputPath = path.join(testFilesDir, 'simple.md');
      const outputPath = path.join(outputDir, 'simple.pdf');

      await fs.writeFile(
        inputPath,
        '# Test Document\n\nThis is a test.\n\n```javascript\nconsole.log("test");\n```'
      );

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.success).toBe(true);
      expect(result.htmlDocument).toContain('Test Document');
      expect(result.htmlDocument).toContain('<h1');
      expect(result.htmlDocument).toContain('This is a test.');
      expect(result.stats.inputSize).toBeGreaterThan(0);
      expect(result.stats.htmlSize).toBeGreaterThan(0);
    });

    test('should handle markdown with frontmatter', async () => {
      const inputPath = path.join(testFilesDir, 'frontmatter.md');
      const outputPath = path.join(outputDir, 'frontmatter.pdf');

      await fs.writeFile(
        inputPath,
        '---\ntitle: Test Title\nauthor: Test Author\n---\n\n# Content\n\nTest content.'
      );

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.success).toBe(true);
      expect(result.htmlDocument).toContain('Test Title');
      expect(result.htmlDocument).toContain('Test Author');
    });

    test('should handle markdown with tables', async () => {
      const inputPath = path.join(testFilesDir, 'table.md');
      const outputPath = path.join(outputDir, 'table.pdf');

      await fs.writeFile(
        inputPath,
        '# Table Test\n\n| Column 1 | Column 2 |\n|----------|----------|\n| Cell 1   | Cell 2   |'
      );

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.success).toBe(true);
      expect(result.htmlDocument).toContain('<table>');
      expect(result.htmlDocument).toContain('<th>Column 1</th>');
      expect(result.htmlDocument).toContain('<td>Cell 1</td>');
    });

    test('should handle markdown with code blocks', async () => {
      const inputPath = path.join(testFilesDir, 'code.md');
      const outputPath = path.join(outputDir, 'code.pdf');

      await fs.writeFile(
        inputPath,
        '# Code Test\n\n```python\ndef hello():\n    print("Hello")\n```'
      );

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.success).toBe(true);
      expect(result.htmlDocument).toContain('<code');
      expect(result.htmlDocument).toContain('def hello()');
    });

    test('should handle markdown with lists', async () => {
      const inputPath = path.join(testFilesDir, 'lists.md');
      const outputPath = path.join(outputDir, 'lists.pdf');

      await fs.writeFile(
        inputPath,
        '# Lists\n\n- Item 1\n- Item 2\n\n1. Numbered 1\n2. Numbered 2'
      );

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.success).toBe(true);
      expect(result.htmlDocument).toContain('<ul>');
      expect(result.htmlDocument).toContain('<ol>');
      expect(result.htmlDocument).toContain('<li>');
    });

    test('should handle markdown with blockquotes', async () => {
      const inputPath = path.join(testFilesDir, 'blockquote.md');
      const outputPath = path.join(outputDir, 'blockquote.pdf');

      await fs.writeFile(
        inputPath,
        '# Blockquote Test\n\n> This is a quote\n> With multiple lines'
      );

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.success).toBe(true);
      expect(result.htmlDocument).toContain('<blockquote>');
    });
  });

  describe('HTML Output Mode', () => {
    test('should save HTML file when outputHtml is true', async () => {
      const inputPath = path.join(testFilesDir, 'html-output.md');
      const outputPath = path.join(outputDir, 'html-output.pdf');
      const htmlPath = path.join(outputDir, 'html-output.html');

      await fs.writeFile(inputPath, '# HTML Output Test\n\nTest content.');

      const result = await convert(inputPath, outputPath, {
        dryRun: true,
        outputHtml: true
      });

      expect(result.success).toBe(true);
      expect(await fs.pathExists(htmlPath)).toBe(true);

      const htmlContent = await fs.readFile(htmlPath, 'utf8');
      expect(htmlContent).toContain('<!DOCTYPE html>');
      expect(htmlContent).toContain('HTML Output Test');
      expect(htmlContent).toContain('<h1');
    });
  });

  describe('Error Handling', () => {
    test('should fail gracefully when file does not exist', async () => {
      const inputPath = path.join(testFilesDir, 'nonexistent.md');
      const outputPath = path.join(outputDir, 'output.pdf');

      await expect(
        convert(inputPath, outputPath, { dryRun: true })
      ).rejects.toThrow();
    });

    test('should fail when file is empty', async () => {
      const inputPath = path.join(testFilesDir, 'empty.md');
      const outputPath = path.join(outputDir, 'empty.pdf');

      await fs.writeFile(inputPath, '');

      await expect(
        convert(inputPath, outputPath, { dryRun: true })
      ).rejects.toThrow('empty');
    });

    test('should fail when file has only whitespace', async () => {
      const inputPath = path.join(testFilesDir, 'whitespace.md');
      const outputPath = path.join(outputDir, 'whitespace.pdf');

      await fs.writeFile(inputPath, '   \n\n   \t\t   \n');

      await expect(
        convert(inputPath, outputPath, { dryRun: true })
      ).rejects.toThrow('empty');
    });
  });

  describe('Theme Support', () => {
    test('should apply default theme', async () => {
      const inputPath = path.join(testFilesDir, 'theme-default.md');
      const outputPath = path.join(outputDir, 'theme-default.pdf');

      await fs.writeFile(inputPath, '# Theme Test\n\nTesting default theme.');

      const result = await convert(inputPath, outputPath, {
        dryRun: true,
        theme: 'default'
      });

      expect(result.success).toBe(true);
      expect(result.htmlDocument).toContain('font-family');
    });

    test('should apply technical theme', async () => {
      const inputPath = path.join(testFilesDir, 'theme-technical.md');
      const outputPath = path.join(outputDir, 'theme-technical.pdf');

      await fs.writeFile(inputPath, '# Theme Test\n\nTesting technical theme.');

      const result = await convert(inputPath, outputPath, {
        dryRun: true,
        theme: 'technical'
      });

      expect(result.success).toBe(true);
      expect(result.htmlDocument).toContain('font-family');
    });

    test('should apply report theme', async () => {
      const inputPath = path.join(testFilesDir, 'theme-report.md');
      const outputPath = path.join(outputDir, 'theme-report.pdf');

      await fs.writeFile(inputPath, '# Theme Test\n\nTesting report theme.');

      const result = await convert(inputPath, outputPath, {
        dryRun: true,
        theme: 'report'
      });

      expect(result.success).toBe(true);
      expect(result.htmlDocument).toContain('font-family');
    });

    test('should apply simple theme', async () => {
      const inputPath = path.join(testFilesDir, 'theme-simple.md');
      const outputPath = path.join(outputDir, 'theme-simple.pdf');

      await fs.writeFile(inputPath, '# Theme Test\n\nTesting simple theme.');

      const result = await convert(inputPath, outputPath, {
        dryRun: true,
        theme: 'simple'
      });

      expect(result.success).toBe(true);
      expect(result.htmlDocument).toContain('font-family');
    });
  });

  describe('Special Characters', () => {
    test('should escape HTML special characters', async () => {
      const inputPath = path.join(testFilesDir, 'special-chars.md');
      const outputPath = path.join(outputDir, 'special-chars.pdf');

      await fs.writeFile(
        inputPath,
        '---\ntitle: Test & Title <script>\n---\n\n# Content\n\nTest & content.'
      );

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.success).toBe(true);
      // Title should be escaped (check in title tag or meta)
      expect(
        result.htmlDocument.includes('&amp;') ||
        result.htmlDocument.includes('&lt;') ||
        result.htmlDocument.includes('Test &amp; Title')
      ).toBe(true);
    });
  });

  describe('Multiple Content Types', () => {
    test('should handle document with all content types', async () => {
      const inputPath = path.join(testFilesDir, 'comprehensive.md');
      const outputPath = path.join(outputDir, 'comprehensive.pdf');

      const content = `# Comprehensive Test

## Headers

### Level 3

#### Level 4

## Formatting

**Bold** and *italic* and \`code\`.

## Lists

- Item 1
- Item 2

1. Numbered 1
2. Numbered 2

## Code

\`\`\`javascript
console.log("test");
\`\`\`

## Table

| Col 1 | Col 2 |
|-------|-------|
| A     | B     |

## Quote

> This is a quote

---

End of document.`;

      await fs.writeFile(inputPath, content);

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.success).toBe(true);
      expect(result.htmlDocument).toContain('<h1');
      expect(result.htmlDocument).toContain('<h2');
      expect(result.htmlDocument).toContain('<h3');
      expect(result.htmlDocument).toContain('<h4');
      expect(result.htmlDocument).toContain('<strong>');
      expect(result.htmlDocument).toContain('<em>');
      expect(result.htmlDocument).toContain('<code');
      expect(result.htmlDocument).toContain('<ul>');
      expect(result.htmlDocument).toContain('<ol>');
      expect(result.htmlDocument).toContain('<table>');
      expect(result.htmlDocument).toContain('<blockquote>');
    });
  });
});
