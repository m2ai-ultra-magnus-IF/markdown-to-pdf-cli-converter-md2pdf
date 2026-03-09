const { escapeHtml } = require('./utils');

/**
 * Theme CSS definitions
 */
const themes = {
  default: `
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    h1, h2, h3, h4, h5, h6 {
      margin-top: 24px;
      margin-bottom: 16px;
      font-weight: 600;
      line-height: 1.25;
    }
    h1 { font-size: 2em; border-bottom: 1px solid #eaecef; padding-bottom: 0.3em; }
    h2 { font-size: 1.5em; border-bottom: 1px solid #eaecef; padding-bottom: 0.3em; }
    h3 { font-size: 1.25em; }
    code {
      background-color: #f6f8fa;
      border-radius: 3px;
      padding: 0.2em 0.4em;
      font-family: 'Courier New', Courier, monospace;
      font-size: 85%;
    }
    pre {
      background-color: #f6f8fa;
      border-radius: 6px;
      padding: 16px;
      overflow: auto;
    }
    pre code {
      background-color: transparent;
      padding: 0;
    }
    blockquote {
      border-left: 4px solid #dfe2e5;
      padding: 0 15px;
      color: #6a737d;
      margin: 0;
    }
    table {
      border-collapse: collapse;
      width: 100%;
      margin: 16px 0;
    }
    table th, table td {
      border: 1px solid #dfe2e5;
      padding: 8px 13px;
    }
    table th {
      background-color: #f6f8fa;
      font-weight: 600;
    }
    img {
      max-width: 100%;
      height: auto;
    }
    a {
      color: #0366d6;
      text-decoration: none;
    }
    a:hover {
      text-decoration: underline;
    }
  `,

  technical: `
    body {
      font-family: 'Courier New', Courier, monospace;
      line-height: 1.6;
      color: #1a1a1a;
      max-width: 850px;
      margin: 0 auto;
      padding: 20px;
      background-color: #ffffff;
    }
    h1, h2, h3, h4, h5, h6 {
      font-family: 'Monaco', 'Consolas', monospace;
      margin-top: 24px;
      margin-bottom: 16px;
      font-weight: 700;
      color: #000;
    }
    h1 { font-size: 2em; border-bottom: 2px solid #000; padding-bottom: 0.3em; }
    h2 { font-size: 1.5em; border-bottom: 1px solid #000; padding-bottom: 0.3em; }
    h3 { font-size: 1.25em; }
    code {
      background-color: #e8e8e8;
      border: 1px solid #ccc;
      border-radius: 2px;
      padding: 0.2em 0.4em;
      font-family: 'Monaco', 'Consolas', monospace;
      font-size: 85%;
    }
    pre {
      background-color: #f5f5f5;
      border: 1px solid #ccc;
      border-left: 3px solid #000;
      padding: 16px;
      overflow: auto;
    }
    pre code {
      background-color: transparent;
      border: none;
      padding: 0;
    }
    blockquote {
      border-left: 4px solid #000;
      padding: 0 15px;
      color: #333;
      font-style: italic;
    }
    table {
      border-collapse: collapse;
      width: 100%;
      margin: 16px 0;
      border: 2px solid #000;
    }
    table th, table td {
      border: 1px solid #000;
      padding: 8px 13px;
    }
    table th {
      background-color: #e8e8e8;
      font-weight: 700;
    }
  `,

  report: `
    body {
      font-family: Georgia, 'Times New Roman', serif;
      line-height: 1.8;
      color: #2c3e50;
      max-width: 750px;
      margin: 0 auto;
      padding: 40px;
    }
    h1, h2, h3, h4, h5, h6 {
      font-family: 'Palatino', 'Book Antiqua', serif;
      margin-top: 32px;
      margin-bottom: 16px;
      font-weight: 600;
      color: #1a252f;
    }
    h1 {
      font-size: 2.5em;
      text-align: center;
      border-bottom: 3px double #34495e;
      padding-bottom: 0.5em;
      margin-bottom: 32px;
    }
    h2 {
      font-size: 1.8em;
      border-bottom: 2px solid #34495e;
      padding-bottom: 0.3em;
    }
    h3 { font-size: 1.4em; }
    code {
      background-color: #ecf0f1;
      border-radius: 3px;
      padding: 0.2em 0.4em;
      font-family: 'Courier New', Courier, monospace;
      font-size: 90%;
    }
    pre {
      background-color: #ecf0f1;
      border-left: 4px solid #34495e;
      border-radius: 4px;
      padding: 16px;
      overflow: auto;
    }
    pre code {
      background-color: transparent;
      padding: 0;
    }
    blockquote {
      border-left: 5px solid #34495e;
      padding: 10px 20px;
      color: #555;
      font-style: italic;
      background-color: #f9f9f9;
    }
    table {
      border-collapse: collapse;
      width: 100%;
      margin: 24px 0;
    }
    table th, table td {
      border: 1px solid #bdc3c7;
      padding: 12px 16px;
      text-align: left;
    }
    table th {
      background-color: #34495e;
      color: white;
      font-weight: 600;
    }
    table tr:nth-child(even) {
      background-color: #f8f9fa;
    }
  `,

  simple: `
    body {
      font-family: Arial, sans-serif;
      line-height: 1.5;
      color: #000;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    h1, h2, h3, h4, h5, h6 {
      margin-top: 20px;
      margin-bottom: 12px;
      font-weight: bold;
    }
    h1 { font-size: 2em; }
    h2 { font-size: 1.5em; }
    h3 { font-size: 1.25em; }
    code {
      background-color: #f0f0f0;
      padding: 0.2em 0.4em;
      font-family: monospace;
    }
    pre {
      background-color: #f0f0f0;
      padding: 12px;
      overflow: auto;
    }
    pre code {
      background-color: transparent;
      padding: 0;
    }
    blockquote {
      border-left: 3px solid #ccc;
      padding: 0 12px;
      color: #666;
    }
    table {
      border-collapse: collapse;
      width: 100%;
      margin: 12px 0;
    }
    table th, table td {
      border: 1px solid #ccc;
      padding: 6px 10px;
    }
    table th {
      background-color: #f0f0f0;
      font-weight: bold;
    }
  `
};

/**
 * Base HTML template
 * @param {string} content - HTML content to inject
 * @param {string} css - CSS styles to inject
 * @param {object} options - Template options
 * @returns {string} - Complete HTML document
 */
function getBaseTemplate(content, css, options = {}) {
  const title = escapeHtml(options.title || 'Document');
  const author = escapeHtml(options.author || '');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="author" content="${author}">
  <title>${title}</title>
  <style>
    * {
      box-sizing: border-box;
    }
    ${css}
  </style>
</head>
<body>
  ${content}
</body>
</html>`;
}

/**
 * Gets the complete HTML template with theme and content
 * @param {string} theme - Theme name
 * @param {string} content - HTML content
 * @param {object} options - Template options
 * @returns {string} - Complete HTML document
 */
function getTemplate(theme, content, options = {}) {
  let css = themes[theme] || themes.default;

  // Append custom CSS if provided
  if (options.customCSS) {
    css += '\n' + options.customCSS;
  }

  return getBaseTemplate(content, css, options);
}

/**
 * Gets available theme names
 * @returns {string[]} - Array of theme names
 */
function getAvailableThemes() {
  return Object.keys(themes);
}

module.exports = {
  getTemplate,
  getAvailableThemes,
  themes
};
