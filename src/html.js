/**
 * HTML generator module - creates complete HTML documents
 */

const { escapeHtml } = require('./utils');

/**
 * Generates a complete HTML document
 * @param {string} htmlContent - HTML content body (already converted from markdown)
 * @param {object} options - HTML generation options
 * @param {string} options.title - Document title
 * @param {string} options.author - Document author
 * @param {string} options.theme - Theme name (for metadata)
 * @param {string} options.css - CSS styles to inject
 * @param {string} options.customCSS - Additional custom CSS to append
 * @returns {string} - Complete HTML document string
 */
function generate(htmlContent, options = {}) {
  const {
    title = 'Document',
    author = '',
    theme = 'default',
    css = '',
    customCSS = ''
  } = options;

  // Validate required parameters
  if (!htmlContent || typeof htmlContent !== 'string') {
    throw new Error('HTML content must be a non-empty string');
  }

  if (!css || typeof css !== 'string') {
    throw new Error('CSS must be provided as a string');
  }

  // Escape user-provided metadata to prevent XSS
  const escapedTitle = escapeHtml(title);
  const escapedAuthor = escapeHtml(author);
  const escapedTheme = escapeHtml(theme);

  // Combine CSS with custom CSS if provided
  let finalCSS = css;
  if (customCSS && typeof customCSS === 'string') {
    finalCSS += '\n' + customCSS;
  }

  // Generate complete HTML document
  const htmlDocument = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="author" content="${escapedAuthor}">
  <meta name="generator" content="md2pdf">
  <meta name="theme" content="${escapedTheme}">
  <title>${escapedTitle}</title>
  <style>
    * {
      box-sizing: border-box;
    }
    ${finalCSS}
  </style>
</head>
<body>
  ${htmlContent}
</body>
</html>`;

  return htmlDocument;
}

module.exports = {
  generate
};
