# md2pdf - Markdown to PDF Converter

## Overview

md2pdf is a lightweight, developer-focused command-line tool that converts Markdown files into beautifully styled PDF documents. It uses marked for Markdown parsing and Puppeteer for high-quality PDF rendering.

## Features

- **Simple CLI interface**: Convert files with a single command
- **Multiple themes**: Choose from pre-built themes (default, technical, report, simple)
- **Custom styling**: Use your own CSS for complete control
- **Flexible formatting**: Configure margins, paper size, and headers/footers
- **Fast and reliable**: Powered by marked and Puppeteer

## Installation

### Prerequisites

- Node.js 16 or higher
- Chrome or Chromium browser installed

### Install Dependencies

```bash
npm install
```

### Global Installation (Optional)

```bash
npm link
```

This makes the `md2pdf` command available globally on your system.

## Usage

### Basic Conversion

```bash
# Convert with default theme
md2pdf input.md output.pdf

# Output path is optional (defaults to input filename with .pdf extension)
md2pdf input.md
```

### With Themes

```bash
# Use the technical theme
md2pdf document.md --theme technical

# Use the report theme
md2pdf document.md --theme report

# Use the simple theme
md2pdf document.md --theme simple
```

### With Custom CSS

```bash
# Apply custom styling
md2pdf document.md --css custom-styles.css

# Combine theme with custom CSS
md2pdf document.md --theme technical --css overrides.css
```

### Page Formatting

```bash
# Set custom margins
md2pdf document.md --margin 30mm

# Use Letter paper size
md2pdf document.md --paper-size Letter

# Disable headers and footers
md2pdf document.md --no-header-footer
```

### Metadata

```bash
# Set document title and author
md2pdf document.md --title "My Report" --author "John Doe"
```

### Verbose Output

```bash
# See detailed conversion progress
md2pdf document.md --verbose
```

## Themes

### Default
Clean, GitHub-style formatting suitable for general documentation.

### Technical
Monospace fonts and structured layout perfect for technical documentation and code-heavy documents.

### Report
Professional serif fonts ideal for formal reports and business documents.

### Simple
Minimal styling for straightforward, no-frills documents.

## CLI Options

| Option | Alias | Type | Default | Description |
|--------|-------|------|---------|-------------|
| `<input>` | - | string | required | Input Markdown file path |
| `<output>` | - | string | `<input>.pdf` | Output PDF file path |
| `--theme` | `-t` | string | `default` | Theme name (default, technical, report, simple) |
| `--css` | `-c` | string | - | Path to custom CSS file |
| `--margin` | `-m` | string | `20mm` | Page margins |
| `--paper-size` | `-p` | string | `A4` | Paper size (A4, Letter, Legal) |
| `--no-header-footer` | - | boolean | `false` | Disable headers and footers |
| `--title` | - | string | - | Document title override |
| `--author` | - | string | - | Document author |
| `--verbose` | `-v` | boolean | `false` | Enable verbose output |
| `--version` | - | - | - | Show version number |
| `--help` | `-h` | - | - | Show help information |

## Examples

```bash
# Basic usage
md2pdf README.md

# Professional report
md2pdf report.md --theme report --title "Q4 Report" --author "Jane Smith"

# Technical documentation
md2pdf api-docs.md --theme technical --paper-size Letter

# Custom styled document
md2pdf document.md --css branding.css --no-header-footer

# Verbose conversion
md2pdf large-doc.md --verbose
```

## Troubleshooting

### Chrome/Chromium Not Found

If you see an error about Chrome not being found, install Chromium:

```bash
# Ubuntu/Debian
sudo apt-get install chromium-browser

# Fedora
sudo dnf install chromium

# macOS (using Homebrew)
brew install --cask chromium
```

### Permission Denied

If you get a permission error when running globally:

```bash
chmod +x src/index.js
```

## Development

### Run Tests

```bash
npm test
```

### Run Locally

```bash
node src/index.js input.md output.pdf
```

## License

MIT
