const fs = require('fs-extra');
const path = require('path');
const styles = require('../src/styles');
const parser = require('../src/parser');
const config = require('../src/config');
const { convert } = require('../src/converter');

// Use absolute paths
const projectRoot = path.resolve(__dirname, '..');
const testFilesDir = path.join(projectRoot, 'test-files');
const outputDir = path.join(projectRoot, 'test-output');

describe('Styling and Configuration Tests', () => {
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

  describe('Theme Tests', () => {
    test('should have different CSS for each theme', () => {
      const defaultTheme = styles.getTheme('default');
      const technicalTheme = styles.getTheme('technical');
      const reportTheme = styles.getTheme('report');
      const simpleTheme = styles.getTheme('simple');

      expect(defaultTheme).not.toBe(technicalTheme);
      expect(defaultTheme).not.toBe(reportTheme);
      expect(defaultTheme).not.toBe(simpleTheme);
      expect(technicalTheme).not.toBe(reportTheme);
    });

    test('default theme should use Georgia font', () => {
      const defaultTheme = styles.getTheme('default');
      expect(defaultTheme).toContain('Georgia');
    });

    test('technical theme should use monospace font', () => {
      const technicalTheme = styles.getTheme('technical');
      expect(technicalTheme).toContain('Consolas');
      expect(technicalTheme).toContain('monospace');
    });

    test('report theme should use Palatino font', () => {
      const reportTheme = styles.getTheme('report');
      expect(reportTheme).toContain('Palatino');
    });

    test('all themes should include syntax highlighting', () => {
      const themes = ['default', 'technical', 'report', 'simple'];
      themes.forEach(themeName => {
        const theme = styles.getTheme(themeName);
        expect(theme).toContain('hljs-keyword');
        expect(theme).toContain('hljs-string');
        expect(theme).toContain('hljs-comment');
      });
    });

    test('all themes should have table styles', () => {
      const themes = ['default', 'technical', 'report', 'simple'];
      themes.forEach(themeName => {
        const theme = styles.getTheme(themeName);
        expect(theme).toContain('table');
        expect(theme).toContain('table th');
        expect(theme).toContain('table td');
      });
    });

    test('all themes should have code block styles', () => {
      const themes = ['default', 'technical', 'report', 'simple'];
      themes.forEach(themeName => {
        const theme = styles.getTheme(themeName);
        expect(theme).toContain('code');
        expect(theme).toContain('pre');
      });
    });
  });

  describe('Parser Metadata Tests', () => {
    test('should extract frontmatter metadata', () => {
      const markdown = `---
title: Test Document
author: John Doe
date: 2026-03-09
description: A test document
---

# Content

This is test content.`;

      const result = parser.parse(markdown);

      expect(result.metadata.frontmatter).toBeDefined();
      expect(result.metadata.frontmatter.title).toBe('Test Document');
      expect(result.metadata.frontmatter.author).toBe('John Doe');
      expect(result.metadata.frontmatter.date).toBe('2026-03-09');
      expect(result.metadata.frontmatter.description).toBe('A test document');

      // Backward compatibility check
      expect(result.metadata.title).toBe('Test Document');
      expect(result.metadata.author).toBe('John Doe');
    });

    test('should detect code blocks', () => {
      const markdownWithCode = '# Test\n\n```javascript\nconsole.log("test");\n```';
      const markdownWithoutCode = '# Test\n\nJust text.';

      const resultWithCode = parser.parse(markdownWithCode);
      const resultWithoutCode = parser.parse(markdownWithoutCode);

      expect(resultWithCode.metadata.hasCode).toBe(true);
      expect(resultWithoutCode.metadata.hasCode).toBe(false);
    });

    test('should detect inline code', () => {
      const markdownWithInlineCode = '# Test\n\nUse `console.log()` to debug.';
      const result = parser.parse(markdownWithInlineCode);

      expect(result.metadata.hasCode).toBe(true);
    });

    test('should detect tables', () => {
      const markdownWithTable = '# Test\n\n| Col 1 | Col 2 |\n|-------|-------|\n| A     | B     |';
      const markdownWithoutTable = '# Test\n\nJust text.';

      const resultWithTable = parser.parse(markdownWithTable);
      const resultWithoutTable = parser.parse(markdownWithoutTable);

      expect(resultWithTable.metadata.hasTables).toBe(true);
      expect(resultWithoutTable.metadata.hasTables).toBe(false);
    });

    test('should extract code block languages', () => {
      const markdown = `# Test

\`\`\`javascript
console.log("test");
\`\`\`

\`\`\`python
print("test")
\`\`\`

\`\`\`javascript
// More JS
\`\`\``;

      const result = parser.parse(markdown);

      expect(result.metadata.languages).toContain('javascript');
      expect(result.metadata.languages).toContain('python');
      expect(result.metadata.languages).toHaveLength(2); // No duplicates
    });

    test('should handle markdown without frontmatter', () => {
      const markdown = '# Test\n\nContent without frontmatter.';
      const result = parser.parse(markdown);

      expect(result.metadata.frontmatter).toEqual({});
      expect(result.html).toContain('<h1');
    });
  });

  describe('Config File Tests', () => {
    test('should load config from file', async () => {
      const configPath = path.join(testFilesDir, 'test-config.json');
      await fs.writeFile(
        configPath,
        JSON.stringify({
          theme: 'technical',
          margin: '15mm',
          paperSize: 'Letter'
        })
      );

      const loadedConfig = await config.fromFile(configPath);

      expect(loadedConfig.theme).toBe('technical');
      expect(loadedConfig.margin).toBe('15mm');
      expect(loadedConfig.paperSize).toBe('Letter');
    });

    test('should merge config with defaults', async () => {
      const configPath = path.join(testFilesDir, 'partial-config.json');
      await fs.writeFile(
        configPath,
        JSON.stringify({
          theme: 'report'
        })
      );

      const loadedConfig = await config.fromFile(configPath);

      expect(loadedConfig.theme).toBe('report');
      expect(loadedConfig.margin).toBe(config.defaults.margin);
      expect(loadedConfig.paperSize).toBe(config.defaults.paperSize);
    });

    test('should validate config and reject invalid theme', async () => {
      const configPath = path.join(testFilesDir, 'invalid-theme.json');
      await fs.writeFile(
        configPath,
        JSON.stringify({
          theme: 'nonexistent'
        })
      );

      await expect(config.fromFile(configPath)).rejects.toThrow('invalid theme');
    });

    test('should validate config and reject invalid margin', async () => {
      const configPath = path.join(testFilesDir, 'invalid-margin.json');
      await fs.writeFile(
        configPath,
        JSON.stringify({
          margin: 'invalid'
        })
      );

      await expect(config.fromFile(configPath)).rejects.toThrow('margin');
    });

    test('should validate config and reject invalid paper size', async () => {
      const configPath = path.join(testFilesDir, 'invalid-paper.json');
      await fs.writeFile(
        configPath,
        JSON.stringify({
          paperSize: 'B5'
        })
      );

      await expect(config.fromFile(configPath)).rejects.toThrow('paperSize');
    });

    test('CLI args should override config file', async () => {
      const configPath = path.join(testFilesDir, 'override-test.json');
      await fs.writeFile(
        configPath,
        JSON.stringify({
          theme: 'technical',
          margin: '15mm'
        })
      );

      const mergedConfig = await config.fromArgs({
        config: configPath,
        theme: 'report', // Override theme from CLI
        verbose: false
      });

      expect(mergedConfig.theme).toBe('report'); // CLI wins
      expect(mergedConfig.margin).toBe('15mm'); // From file
    });

    test('should load .md2pdf.json automatically', async () => {
      const autoConfigPath = path.join(process.cwd(), '.md2pdf.json');
      const configExisted = await fs.pathExists(autoConfigPath);
      let originalConfig = null;

      // Backup existing config if present
      if (configExisted) {
        originalConfig = await fs.readFile(autoConfigPath, 'utf8');
      }

      try {
        // Create test auto-config
        await fs.writeFile(
          autoConfigPath,
          JSON.stringify({
            theme: 'simple',
            margin: '25mm'
          })
        );

        const mergedConfig = await config.fromArgs({
          verbose: false
        });

        expect(mergedConfig.theme).toBe('simple');
        expect(mergedConfig.margin).toBe('25mm');
      } finally {
        // Restore original config or remove test config
        if (configExisted && originalConfig) {
          await fs.writeFile(autoConfigPath, originalConfig);
        } else {
          await fs.remove(autoConfigPath);
        }
      }
    });
  });

  describe('Integration Tests - Themes with Dry Run', () => {
    test('technical theme produces different HTML than default', async () => {
      const inputPath = path.join(testFilesDir, 'theme-comparison.md');
      const outputPath = path.join(outputDir, 'theme-comparison.pdf');

      await fs.writeFile(
        inputPath,
        '# Test\n\n```javascript\nconsole.log("test");\n```\n\n| Col 1 | Col 2 |\n|-------|-------|\n| A     | B     |'
      );

      const resultDefault = await convert(inputPath, outputPath, {
        dryRun: true,
        theme: 'default'
      });

      const resultTechnical = await convert(inputPath, outputPath, {
        dryRun: true,
        theme: 'technical'
      });

      expect(resultDefault.htmlDocument).not.toBe(resultTechnical.htmlDocument);
      expect(resultDefault.htmlDocument).toContain('Georgia');
      expect(resultTechnical.htmlDocument).toContain('Consolas');
    });

    test('report theme has distinct styling', async () => {
      const inputPath = path.join(testFilesDir, 'report-test.md');
      const outputPath = path.join(outputDir, 'report-test.pdf');

      await fs.writeFile(inputPath, '# Report Title\n\n## Section 1\n\nContent here.');

      const result = await convert(inputPath, outputPath, {
        dryRun: true,
        theme: 'report'
      });

      expect(result.htmlDocument).toContain('Palatino');
      expect(result.htmlDocument).toContain('text-align: center'); // Report h1 is centered
    });

    test('custom CSS is injected into HTML', async () => {
      const inputPath = path.join(testFilesDir, 'custom-css-test.md');
      const outputPath = path.join(outputDir, 'custom-css-test.pdf');
      const cssPath = path.join(testFilesDir, 'custom.css');

      await fs.writeFile(inputPath, '# Test\n\nContent.');
      await fs.writeFile(cssPath, 'body { font-size: 42pt; color: red; }');

      const result = await convert(inputPath, outputPath, {
        dryRun: true,
        customCSS: await fs.readFile(cssPath, 'utf8')
      });

      expect(result.htmlDocument).toContain('font-size: 42pt');
      expect(result.htmlDocument).toContain('color: red');
    });
  });

  describe('Frontmatter in Conversion', () => {
    test('frontmatter metadata is used in document', async () => {
      const inputPath = path.join(testFilesDir, 'frontmatter-conversion.md');
      const outputPath = path.join(outputDir, 'frontmatter-conversion.pdf');

      await fs.writeFile(
        inputPath,
        '---\ntitle: My Test Doc\nauthor: Test Author\n---\n\n# Content\n\nTest.'
      );

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.htmlDocument).toContain('My Test Doc');
      expect(result.htmlDocument).toContain('Test Author');
    });

    test('CLI title overrides frontmatter title', async () => {
      const inputPath = path.join(testFilesDir, 'frontmatter-override.md');
      const outputPath = path.join(outputDir, 'frontmatter-override.pdf');

      await fs.writeFile(
        inputPath,
        '---\ntitle: Original Title\n---\n\n# Content'
      );

      const result = await convert(inputPath, outputPath, {
        dryRun: true,
        title: 'Override Title'
      });

      expect(result.htmlDocument).toContain('Override Title');
    });
  });

  describe('Table Rendering', () => {
    test('tables are properly rendered in HTML', async () => {
      const inputPath = path.join(testFilesDir, 'table-render.md');
      const outputPath = path.join(outputDir, 'table-render.pdf');

      await fs.writeFile(
        inputPath,
        `# Tables Test

| Name | Age | City |
|------|-----|------|
| Alice | 30 | NYC |
| Bob | 25 | LA |
| Charlie | 35 | Chicago |`
      );

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.htmlDocument).toContain('<table>');
      expect(result.htmlDocument).toContain('<thead>');
      expect(result.htmlDocument).toContain('<th>Name</th>');
      expect(result.htmlDocument).toContain('<th>Age</th>');
      expect(result.htmlDocument).toContain('<td>Alice</td>');
      expect(result.htmlDocument).toContain('<td>30</td>');
    });
  });

  describe('Code Block Tests', () => {
    test('code blocks with language hints are rendered', async () => {
      const inputPath = path.join(testFilesDir, 'code-blocks.md');
      const outputPath = path.join(outputDir, 'code-blocks.pdf');

      await fs.writeFile(
        inputPath,
        '# Code\n\n```python\ndef hello():\n    print("Hello")\n```'
      );

      const result = await convert(inputPath, outputPath, { dryRun: true });

      expect(result.htmlDocument).toContain('<pre>');
      expect(result.htmlDocument).toContain('<code');
      expect(result.htmlDocument).toContain('def hello()');
    });
  });
});
