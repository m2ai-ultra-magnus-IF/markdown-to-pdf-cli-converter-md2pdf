#!/bin/bash
# md2pdf - Development server startup script

set -e

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

echo "Setting up md2pdf CLI Converter..."

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install
fi

# Create a sample markdown file if it doesn't exist
if [ ! -f "sample.md" ]; then
  cat > sample.md << 'EOF'
# Sample Document

This is a **sample** markdown document for testing md2pdf.

## Features

- Item 1
- Item 2
- Item 3

## Code Example

```javascript
console.log('Hello, md2pdf!');
```

## Table

| Column 1 | Column 2 | Column 3 |
|----------|----------|----------|
| Cell 1   | Cell 2   | Cell 3   |
| Cell 4   | Cell 5   | Cell 6   |
EOF
fi

echo "md2pdf is ready!"
echo "Usage: node src/cli.js sample.md output.pdf"
echo "Or: node src/index.js --help"
