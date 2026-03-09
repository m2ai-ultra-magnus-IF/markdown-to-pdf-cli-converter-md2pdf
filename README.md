# md2pdf - Markdown to PDF CLI Converter

A lightweight, developer-focused command-line tool to convert Markdown files into styled PDF documents with support for themes, custom CSS, and batch processing.

## Features

- 🚀 Simple CLI interface with intuitive commands
- 🎨 Multiple pre-built themes (default, technical, report, simple)
- ✨ Custom CSS support for complete styling control
- 📄 Batch processing for multiple files
- 📏 Page formatting options (margins, paper size)
- 💻 Syntax highlighting for code blocks
- 📊 Full table support
- 📝 Frontmatter metadata extraction
- ⚡ Progress indicators for large files
- 🔧 Configuration file support
- 🧪 Dry-run mode for testing without Chrome

## Installation

### From npm (when published)

```bash
npm install -g md2pdf
```

### From source

```bash
git clone https://github.com/yourusername/md2pdf.git
cd md2pdf
npm install
npm link  # makes md2pdf available globally
```

### Using npx (no installation required)

```bash
npx md2pdf input.md
```

## Requirements

- Node.js 16.0.0 or higher
- Chrome/Chromium browser (for PDF rendering)
  - Ubuntu/Debian: `sudo apt-get install chromium-browser`
  - Fedora: `sudo dnf install chromium`
  - macOS: `brew install --cask chromium`
  - Windows: Download from [chromium.org](https://www.chromium.org/getting-involved/download-chromium)
  - Or set `CHROME_PATH` environment variable to your Chrome executable

## Quick Start

```bash
# Convert a single file
md2pdf input.md

# Convert with a specific theme
md2pdf input.md --theme technical

# Convert multiple files
md2pdf file1.md file2.md file3.md --output-dir ./pdfs/

# Convert all markdown files in current directory
md2pdf *.md --output-dir ./pdfs/
```

## Usage

### Basic Conversion

```bash
# Convert input.md to input.pdf
md2pdf input.md

# Specify output file
md2pdf input.md --output report.pdf

# Use a specific theme
md2pdf input.md --theme report
```

### Batch Processing

```bash
# Convert multiple files to a directory
md2pdf file1.md file2.md file3.md --output-dir ./pdfs/

# Convert all markdown files with a pattern
md2pdf docs/*.md --output-dir ./output/

# Batch convert with custom theme
md2pdf *.md --output-dir ./pdfs/ --theme technical
```

### Themes

md2pdf includes four built-in themes:

**default** - Classic document style with serif fonts, suitable for general documentation
```bash
md2pdf input.md --theme default
```

**technical** - Monospace-focused theme optimized for technical documentation and code-heavy content
```bash
md2pdf input.md --theme technical
```

**report** - Professional report style with elegant typography and formal layout
```bash
md2pdf input.md --theme report
```

**simple** - Minimal, clean design with sans-serif fonts for straightforward documents
```bash
md2pdf input.md --theme simple
```

### Custom Styling

```bash
# Use custom CSS file
md2pdf input.md --css custom.css

# Custom CSS overrides theme styles
md2pdf input.md --theme technical --css custom.css
```

### Page Formatting

```bash
# Set margins (default: 20mm)
md2pdf input.md --margin 25mm

# Set paper size (default: A4)
md2pdf input.md --paper-size Letter

# Available paper sizes: A4, Letter, Legal
md2pdf input.md --paper-size Legal

# Disable header/footer
md2pdf input.md --no-header-footer
```

### Frontmatter Metadata

Add YAML frontmatter to your markdown files:

```markdown
---
title: My Document
author: John Doe
date: 2026-03-09
---

# Content starts here
```

Override frontmatter in CLI:

```bash
md2pdf input.md --title "Custom Title" --author "Jane Doe"
```

### Configuration File

Create a `.md2pdf.json` file in your project root:

```json
{
  "theme": "technical",
  "margin": "25mm",
  "paperSize": "A4",
  "customCSS": "./styles/custom.css",
  "headerFooter": true
}
```

Or use a custom config file:

```bash
md2pdf input.md --config my-config.json
```

**Configuration priority (lowest to highest):**
1. Default values
2. `.md2pdf.json` file
3. `--config` file
4. CLI arguments

### Advanced Options

```bash
# Dry run (validate without rendering PDF, no Chrome needed)
md2pdf input.md --dry-run

# Save intermediate HTML for debugging
md2pdf input.md --output-html

# Verbose output
md2pdf input.md --verbose

# Debug mode (shows full stack traces)
DEBUG=1 md2pdf input.md
```

## CLI Options

| Option | Alias | Type | Description |
|--------|-------|------|-------------|
| `--theme` | `-t` | string | Theme to use (default, technical, report, simple) |
| `--config` | | string | Path to JSON config file |
| `--css` | `-c` | string | Path to custom CSS file |
| `--margin` | `-m` | string | Page margins (e.g., "20mm", "1in") |
| `--paper-size` | `-p` | string | Paper size (A4, Letter, Legal) |
| `--no-header-footer` | | boolean | Disable headers and footers |
| `--title` | | string | Document title override |
| `--author` | | string | Document author |
| `--output` | | string | Output PDF file path (single file only) |
| `--output-dir` | `-o` | string | Output directory (batch mode) |
| `--output-html` | | boolean | Save intermediate HTML file |
| `--dry-run` | | boolean | Validate without rendering (no Chrome needed) |
| `--verbose` | `-v` | boolean | Enable verbose output |
| `--help` | `-h` | | Show help information |
| `--version` | | | Show version number |

## Examples

### Single File Examples

```bash
# Basic conversion
md2pdf README.md

# With custom output name
md2pdf docs/api.md --output api-reference.pdf

# Technical theme with custom margins
md2pdf code-guide.md --theme technical --margin 15mm

# Report with custom title
md2pdf summary.md --theme report --title "Q4 Summary Report"
```

### Batch Processing Examples

```bash
# Convert all markdown in current directory
md2pdf *.md --output-dir ./pdfs/

# Convert docs folder
md2pdf docs/*.md --output-dir ./output/docs/

# Multiple specific files
md2pdf intro.md chapter1.md chapter2.md --output-dir ./book/

# Batch with theme and verbose
md2pdf *.md --output-dir ./output/ --theme technical --verbose
```

### Configuration File Example

Create `.md2pdf.json`:

```json
{
  "theme": "report",
  "margin": "25mm",
  "paperSize": "Letter",
  "headerFooter": true
}
```

Then simply run:

```bash
md2pdf document.md
```

## Troubleshooting

### Chrome/Chromium not found

**Error:** `Chrome/Chromium not found`

**Solution:**
- Install Chrome/Chromium (see Installation section)
- Or set the `CHROME_PATH` environment variable:
  ```bash
  export CHROME_PATH=/path/to/chrome
  md2pdf input.md
  ```

### Large file conversion is slow

**Symptom:** Files over 100KB take a long time to convert

**Solution:**
- md2pdf will warn you about large files automatically
- Consider splitting very large documents into chapters
- Use `--dry-run` first to validate the markdown quickly
- Ensure you have sufficient system memory

### Output directory doesn't exist

**Error:** `Output directory does not exist`

**Solution:** md2pdf now automatically creates output directories. If you see this error, check parent directory permissions.

### Permission denied

**Error:** `Permission denied: /path/to/output.pdf`

**Solution:**
- Check write permissions on the output directory
- Try a different output location
- Run with appropriate permissions

### Empty or whitespace-only files

**Error:** `Input file is empty or contains no content`

**Solution:** Ensure your markdown file has actual content (not just whitespace)

## Development

### Setup

```bash
git clone https://github.com/yourusername/md2pdf.git
cd md2pdf
npm install
```

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test -- tests/batch.test.js
```

### Project Structure

```
md2pdf/
├── src/
│   ├── index.js      - Entry point with shebang
│   ├── cli.js        - CLI argument parsing (yargs)
│   ├── converter.js  - Main conversion logic
│   ├── parser.js     - Markdown parsing (marked)
│   ├── html.js       - HTML generation
│   ├── pdf.js        - PDF rendering (puppeteer)
│   ├── styles.js     - Theme CSS definitions
│   ├── utils.js      - Utility functions
│   ├── config.js     - Configuration loading
│   └── templates.js  - HTML templates
├── tests/
│   ├── cli.test.js
│   ├── converter.test.js
│   ├── integration.test.js
│   ├── batch.test.js
│   ├── utils.test.js
│   └── styling.test.js
├── config/           - Example config files
├── docs/             - Additional documentation
├── package.json
└── README.md
```

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass (`npm test`)
6. Commit your changes (`git commit -m 'Add amazing feature'`)
7. Push to the branch (`git push origin feature/amazing-feature`)
8. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Tech Stack

- **Node.js 16+** - Runtime environment
- **marked** - Markdown parser with GitHub Flavored Markdown support
- **puppeteer-core** - Headless Chrome for PDF rendering
- **yargs** - Command-line argument parsing
- **chalk** - Terminal styling
- **fs-extra** - Enhanced file system operations

## Changelog

### 1.0.0 (2026-03-09)

- Initial release
- Four built-in themes (default, technical, report, simple)
- Batch processing support
- Custom CSS support
- Configuration file support
- Frontmatter metadata extraction
- Progress indicators for large files
- Dry-run mode
- Comprehensive test suite
