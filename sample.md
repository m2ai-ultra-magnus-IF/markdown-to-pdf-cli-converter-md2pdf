---
title: Comprehensive Markdown to PDF Test Document
author: md2pdf Testing Suite
---

# Comprehensive Markdown to PDF Test Document

This document tests all major Markdown features supported by md2pdf.

## Heading Level 2

Testing various text formatting options:

### Heading Level 3

This is a paragraph with **bold text**, *italic text*, and `inline code`. We can also combine them: ***bold and italic***.

#### Heading Level 4

Here's a paragraph with [a link to GitHub](https://github.com) and some more text to test wrapping behavior in the PDF output.

##### Heading Level 5

Testing even smaller headings.

###### Heading Level 6

The smallest heading level supported by Markdown.

---

## Lists

### Unordered Lists

- First item
- Second item with **bold text**
- Third item with `inline code`
  - Nested item 1
  - Nested item 2
    - Double nested item
- Back to top level

### Ordered Lists

1. First numbered item
2. Second numbered item
3. Third numbered item
   1. Nested numbered item
   2. Another nested item
4. Back to top level

### Mixed Lists

1. Start with numbers
   - Switch to bullets
   - More bullets
2. Back to numbers
   - Bullets again

---

## Code Blocks

### JavaScript

```javascript
// Function to calculate factorial
function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

console.log(factorial(5)); // Output: 120
```

### Python

```python
def fibonacci(n):
    """Calculate the nth Fibonacci number."""
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

print(fibonacci(10))  # Output: 55
```

### Bash

```bash
#!/bin/bash
# Script to backup files
for file in *.txt; do
  cp "$file" "backup_$file"
done
echo "Backup complete!"
```

---

## Blockquotes

> This is a blockquote. It can contain multiple lines
> and even **formatted text** or `code`.

> Blockquotes can also be used for callouts and important notes.
>
> They can span multiple paragraphs.

---

## Tables

### Simple Table

| Feature | Supported | Notes |
|---------|-----------|-------|
| Headers | ✓ | H1-H6 |
| Bold | ✓ | **text** |
| Italic | ✓ | *text* |
| Code | ✓ | `code` |

### Alignment Table

| Left-aligned | Center-aligned | Right-aligned |
|:-------------|:--------------:|--------------:|
| Left | Center | Right |
| Text | Text | Text |
| 100 | 200 | 300 |

### Complex Table

| Language | Extension | Syntax | Example |
|----------|-----------|--------|---------|
| JavaScript | .js | C-style | `console.log()` |
| Python | .py | Indentation | `print()` |
| Ruby | .rb | Ruby-style | `puts` |
| Go | .go | C-style | `fmt.Println()` |
| Rust | .rs | C-style | `println!()` |

---

## Horizontal Rules

Above this line.

---

Below this line.

***

Another style.

___

Yet another style.

---

## Inline Elements

Testing various inline elements:

- **Bold text**
- *Italic text*
- ***Bold and italic***
- `inline code`
- ~~Strikethrough~~ (if supported)
- Links: [GitHub](https://github.com)
- Inline HTML entities: &copy; 2024 &mdash; &reg;

---

## Edge Cases

### Empty Code Block

```
```

### Long Code Line

```javascript
const veryLongVariableName = "This is a very long string that might cause wrapping issues in the PDF output when rendered with fixed-width fonts in code blocks";
```

### Code Without Language

```
Plain text code block
No syntax highlighting
Just monospace font
```

---

## Special Characters

Testing special characters that might need escaping:

- Ampersand: & &amp;
- Less than: < &lt;
- Greater than: > &gt;
- Quotes: "double" 'single'
- Apostrophe: it's
- Em dash: —
- En dash: –

---

## Nested Formatting

This paragraph tests **bold with `code inside`** and *italic with **bold inside** and `code`*.

We can also have `code with **bold** inside` (though this might not render as expected).

---

## Multiple Paragraphs

This is the first paragraph. It contains some text to demonstrate how paragraphs are separated in the PDF output.

This is the second paragraph. Notice the spacing between paragraphs.

This is the third paragraph. Testing continues.

---

## End of Document

This comprehensive test document covers:

1. All heading levels (H1-H6)
2. Text formatting (bold, italic, code)
3. Lists (ordered, unordered, nested, mixed)
4. Code blocks (with multiple languages)
5. Blockquotes
6. Tables (simple, aligned, complex)
7. Horizontal rules
8. Links
9. Special characters
10. Edge cases

**Test completed successfully!**
