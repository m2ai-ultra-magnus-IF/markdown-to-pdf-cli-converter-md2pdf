# Usage Guide

## Quick Start

The simplest way to use md2pdf:

```bash
md2pdf input.md
```

This converts `input.md` to `input.pdf` using the default theme.

## Detailed Usage

### Specifying Output

```bash
# Explicit output path
md2pdf input.md output.pdf

# Output to different directory
md2pdf input.md ~/Documents/output.pdf
```

### Choosing Themes

md2pdf includes four built-in themes:

#### Default Theme
```bash
md2pdf document.md --theme default
```
- Clean, modern styling
- GitHub-inspired formatting
- Good for general documentation

#### Technical Theme
```bash
md2pdf document.md --theme technical
```
- Monospace fonts
- High contrast
- Perfect for code documentation

#### Report Theme
```bash
md2pdf document.md --theme report
```
- Professional serif fonts
- Formal layout
- Ideal for business documents

#### Simple Theme
```bash
md2pdf document.md --theme simple
```
- Minimal styling
- Fast rendering
- No-frills output

### Custom Styling

You can provide your own CSS:

```bash
md2pdf document.md --css mystyles.css
```

Custom CSS is applied on top of the selected theme. To start from scratch, use the simple theme as a base:

```bash
md2pdf document.md --theme simple --css mystyles.css
```

### Page Formatting

#### Margins

```bash
# Uniform margin
md2pdf document.md --margin 25mm

# Also supports other units
md2pdf document.md --margin 1in
```

#### Paper Size

```bash
# A4 (default)
md2pdf document.md --paper-size A4

# US Letter
md2pdf document.md --paper-size Letter

# Legal
md2pdf document.md --paper-size Legal
```

#### Headers and Footers

By default, documents include page numbers in the footer. To disable:

```bash
md2pdf document.md --no-header-footer
```

### Document Metadata

```bash
# Set title
md2pdf document.md --title "Project Documentation"

# Set author
md2pdf document.md --author "Development Team"

# Set both
md2pdf document.md --title "API Guide" --author "Jane Doe"
```

### Verbose Mode

See detailed progress during conversion:

```bash
md2pdf document.md --verbose
```

Output includes:
- File validation
- Parsing progress
- Theme application
- Browser launch
- PDF rendering

## Advanced Examples

### Corporate Report

```bash
md2pdf quarterly-report.md \
  --theme report \
  --title "Q4 2024 Financial Report" \
  --author "Finance Department" \
  --margin 30mm \
  --paper-size Letter
```

### API Documentation

```bash
md2pdf api-docs.md \
  --theme technical \
  --title "REST API Reference" \
  --paper-size A4 \
  --verbose
```

### Custom Branded Document

```bash
md2pdf proposal.md \
  --css company-branding.css \
  --title "Project Proposal" \
  --author "Sales Team" \
  --no-header-footer
```

## Markdown Features

md2pdf supports standard Markdown syntax:

### Headings
```markdown
# Heading 1
## Heading 2
### Heading 3
```

### Emphasis
```markdown
**bold text**
*italic text*
`inline code`
```

### Lists
```markdown
- Unordered item
- Another item

1. Ordered item
2. Another item
```

### Code Blocks
```markdown
\```javascript
function hello() {
  console.log("Hello, world!");
}
\```
```

### Tables
```markdown
| Column 1 | Column 2 |
|----------|----------|
| Data 1   | Data 2   |
```

### Links and Images
```markdown
[Link text](https://example.com)
![Alt text](image.png)
```

### Blockquotes
```markdown
> This is a quote
> It can span multiple lines
```

## Tips and Best Practices

1. **Test with verbose mode first**: Use `--verbose` to see what's happening during conversion

2. **Start with a built-in theme**: Customize only if needed

3. **Keep Markdown simple**: Complex HTML may not render correctly

4. **Use relative image paths**: Images should be relative to the Markdown file

5. **Check Chrome installation**: Ensure Chromium is installed before first use

6. **Preview before customizing**: Generate with default settings first to see the baseline

## Common Workflows

### Documentation Pipeline

```bash
# Convert all markdown files
for file in docs/*.md; do
  md2pdf "$file" --theme technical --verbose
done
```

### CI/CD Integration

```bash
# In your build script
md2pdf README.md docs/README.pdf --theme default
md2pdf CHANGELOG.md docs/CHANGELOG.pdf --theme simple
```

### Quick Notes to PDF

```bash
# Add this as a shell alias
alias note2pdf='md2pdf --theme simple --no-header-footer'

# Then use it
note2pdf meeting-notes.md
```

## Troubleshooting

### Chrome Not Found

Install Chromium:
- Ubuntu: `sudo apt-get install chromium-browser`
- Fedora: `sudo dnf install chromium`
- macOS: `brew install --cask chromium`

### File Not Found Error

Ensure the input file:
- Exists at the specified path
- Has `.md` or `.markdown` extension
- Is readable by the current user

### PDF Not Generated

Check that:
- Output directory exists and is writable
- You have sufficient disk space
- Chrome/Chromium is properly installed

### Style Issues

If the PDF doesn't look right:
- Try a different theme
- Check your custom CSS syntax
- Use `--verbose` to see if there are errors
