const fs = require('fs-extra');
const path = require('path');

/**
 * Style engine module - manages CSS themes
 */

/**
 * Syntax highlighting CSS for code blocks
 */
const syntaxHighlightingCSS = `
  /* Syntax highlighting colors */
  .hljs-keyword { color: #d73a49; font-weight: bold; }
  .hljs-string { color: #032f62; }
  .hljs-number { color: #005cc5; }
  .hljs-comment { color: #6a737d; font-style: italic; }
  .hljs-function { color: #6f42c1; }
  .hljs-class { color: #6f42c1; font-weight: bold; }
  .hljs-variable { color: #e36209; }
  .hljs-built_in { color: #005cc5; }
  .hljs-literal { color: #005cc5; }
  .hljs-title { color: #6f42c1; font-weight: bold; }
  .hljs-attr { color: #005cc5; }
  .hljs-tag { color: #22863a; }
  .hljs-name { color: #22863a; }
  .hljs-selector-tag { color: #22863a; }
  .hljs-meta { color: #6a737d; }
  .hljs-operator { color: #d73a49; }
`;

/**
 * Theme CSS definitions
 */
const themes = {
  default: `
    body {
      font-family: Georgia, 'Times New Roman', serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 20mm;
      font-size: 11pt;
    }
    h1, h2, h3, h4, h5, h6 {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      margin-top: 24px;
      margin-bottom: 16px;
      font-weight: 600;
      line-height: 1.25;
      color: #1a1a1a;
    }
    h1 {
      font-size: 2.2em;
      border-bottom: 2px solid #eaecef;
      padding-bottom: 0.3em;
      page-break-after: avoid;
    }
    h2 {
      font-size: 1.7em;
      border-bottom: 1px solid #eaecef;
      padding-bottom: 0.3em;
      page-break-after: avoid;
    }
    h3 {
      font-size: 1.4em;
      page-break-after: avoid;
    }
    h4 {
      font-size: 1.2em;
      page-break-after: avoid;
    }
    p {
      margin-top: 0;
      margin-bottom: 16px;
      text-align: justify;
    }
    code {
      background-color: #f6f8fa;
      border: 1px solid #e1e4e8;
      border-radius: 3px;
      padding: 0.2em 0.4em;
      font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
      font-size: 90%;
      color: #e83e8c;
    }
    pre {
      background-color: #f6f8fa;
      border: 1px solid #e1e4e8;
      border-radius: 6px;
      padding: 16px;
      overflow: auto;
      line-height: 1.45;
      page-break-inside: avoid;
    }
    pre code {
      background-color: transparent;
      border: none;
      padding: 0;
      color: #24292e;
      font-size: 85%;
    }
    blockquote {
      border-left: 4px solid #dfe2e5;
      padding: 0 15px;
      color: #6a737d;
      margin: 16px 0;
      font-style: italic;
    }
    table {
      border-collapse: collapse;
      width: 100%;
      margin: 16px 0;
      page-break-inside: avoid;
    }
    table th, table td {
      border: 1px solid #dfe2e5;
      padding: 8px 13px;
      text-align: left;
    }
    table th {
      background-color: #f6f8fa;
      font-weight: 600;
    }
    table tr:nth-child(even) {
      background-color: #f9f9f9;
    }
    img {
      max-width: 100%;
      height: auto;
      display: block;
      margin: 16px auto;
    }
    a {
      color: #0366d6;
      text-decoration: none;
    }
    a:hover {
      text-decoration: underline;
    }
    ul, ol {
      padding-left: 2em;
      margin: 16px 0;
    }
    li {
      margin-bottom: 8px;
    }
    hr {
      border: none;
      border-top: 2px solid #eaecef;
      margin: 24px 0;
    }
    ${syntaxHighlightingCSS}
  `,

  technical: `
    body {
      font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
      line-height: 1.5;
      color: #1a1a1a;
      max-width: 850px;
      margin: 0 auto;
      padding: 15mm;
      background-color: #ffffff;
      font-size: 10pt;
    }
    h1, h2, h3, h4, h5, h6 {
      font-family: 'Consolas', 'Monaco', monospace;
      margin-top: 20px;
      margin-bottom: 12px;
      font-weight: 700;
      color: #000;
      letter-spacing: -0.5px;
      page-break-after: avoid;
    }
    h1 {
      font-size: 1.8em;
      border-bottom: 2px solid #000;
      padding-bottom: 0.3em;
      text-transform: uppercase;
    }
    h2 {
      font-size: 1.4em;
      border-bottom: 1px solid #333;
      padding-bottom: 0.3em;
    }
    h3 {
      font-size: 1.2em;
      color: #333;
    }
    h4 {
      font-size: 1.1em;
      color: #555;
    }
    p {
      margin-top: 0;
      margin-bottom: 12px;
    }
    code {
      background-color: #e8e8e8;
      border: 1px solid #bbb;
      border-radius: 2px;
      padding: 0.15em 0.4em;
      font-family: 'Consolas', 'Monaco', monospace;
      font-size: 92%;
      color: #000;
    }
    pre {
      background-color: #f5f5f5;
      border: 1px solid #ccc;
      border-left: 4px solid #000;
      padding: 14px;
      overflow: auto;
      line-height: 1.4;
      page-break-inside: avoid;
    }
    pre code {
      background-color: transparent;
      border: none;
      padding: 0;
      font-size: 88%;
    }
    blockquote {
      border-left: 4px solid #000;
      padding: 8px 15px;
      margin: 12px 0;
      color: #333;
      font-style: italic;
      background-color: #fafafa;
    }
    table {
      border-collapse: collapse;
      width: 100%;
      margin: 16px 0;
      border: 2px solid #000;
      font-size: 95%;
      page-break-inside: avoid;
    }
    table th, table td {
      border: 1px solid #000;
      padding: 6px 10px;
      text-align: left;
    }
    table th {
      background-color: #e8e8e8;
      font-weight: 700;
    }
    table tr:nth-child(even) {
      background-color: #f8f8f8;
    }
    ul, ol {
      padding-left: 2em;
      margin: 12px 0;
    }
    li {
      margin-bottom: 6px;
    }
    a {
      color: #0000ee;
      text-decoration: underline;
    }
    hr {
      border: none;
      border-top: 1px solid #000;
      margin: 20px 0;
    }
    ${syntaxHighlightingCSS}
  `,

  report: `
    @page {
      margin: 25mm;
    }
    body {
      font-family: 'Palatino Linotype', 'Palatino', 'Book Antiqua', Georgia, serif;
      line-height: 1.8;
      color: #2c3e50;
      max-width: 750px;
      margin: 0 auto;
      padding: 30mm 25mm;
      font-size: 11pt;
    }
    h1, h2, h3, h4, h5, h6 {
      font-family: 'Palatino Linotype', 'Palatino', 'Book Antiqua', serif;
      margin-top: 32px;
      margin-bottom: 16px;
      font-weight: 600;
      color: #1a252f;
      page-break-after: avoid;
    }
    h1 {
      font-size: 2.5em;
      text-align: center;
      border-bottom: 3px double #34495e;
      padding-bottom: 0.5em;
      margin-bottom: 32px;
      margin-top: 0;
      letter-spacing: 1px;
    }
    h2 {
      font-size: 1.8em;
      border-bottom: 2px solid #34495e;
      padding-bottom: 0.3em;
      margin-top: 40px;
    }
    h3 {
      font-size: 1.4em;
      color: #34495e;
      margin-top: 28px;
    }
    h4 {
      font-size: 1.2em;
      color: #34495e;
    }
    p {
      margin-top: 0;
      margin-bottom: 16px;
      text-align: justify;
      text-indent: 0;
    }
    code {
      background-color: #ecf0f1;
      border: 1px solid #bdc3c7;
      border-radius: 3px;
      padding: 0.2em 0.5em;
      font-family: 'Consolas', 'Courier New', monospace;
      font-size: 90%;
      color: #e74c3c;
    }
    pre {
      background-color: #ecf0f1;
      border: 1px solid #bdc3c7;
      border-left: 4px solid #34495e;
      border-radius: 4px;
      padding: 16px;
      overflow: auto;
      line-height: 1.5;
      page-break-inside: avoid;
    }
    pre code {
      background-color: transparent;
      border: none;
      padding: 0;
      color: #2c3e50;
      font-size: 88%;
    }
    blockquote {
      border-left: 5px solid #34495e;
      padding: 12px 20px;
      margin: 20px 0;
      color: #555;
      font-style: italic;
      background-color: #f9f9f9;
    }
    table {
      border-collapse: collapse;
      width: 100%;
      margin: 24px 0;
      font-size: 95%;
      page-break-inside: avoid;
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
    ul, ol {
      padding-left: 2.5em;
      margin: 16px 0;
    }
    li {
      margin-bottom: 10px;
    }
    a {
      color: #3498db;
      text-decoration: none;
      border-bottom: 1px dotted #3498db;
    }
    a:hover {
      border-bottom-style: solid;
    }
    hr {
      border: none;
      border-top: 2px solid #bdc3c7;
      margin: 32px 0;
    }
    img {
      max-width: 100%;
      height: auto;
      display: block;
      margin: 20px auto;
    }
    ${syntaxHighlightingCSS}
  `,

  simple: `
    body {
      font-family: Arial, Helvetica, sans-serif;
      line-height: 1.6;
      color: #000;
      max-width: 800px;
      margin: 0 auto;
      padding: 20mm;
      font-size: 11pt;
    }
    h1, h2, h3, h4, h5, h6 {
      margin-top: 24px;
      margin-bottom: 12px;
      font-weight: bold;
      color: #000;
      page-break-after: avoid;
    }
    h1 { font-size: 2em; margin-top: 0; }
    h2 { font-size: 1.6em; }
    h3 { font-size: 1.3em; }
    h4 { font-size: 1.1em; }
    p {
      margin-top: 0;
      margin-bottom: 12px;
    }
    code {
      background-color: #f5f5f5;
      border: 1px solid #ddd;
      padding: 0.2em 0.4em;
      font-family: monospace;
      font-size: 90%;
    }
    pre {
      background-color: #f5f5f5;
      border: 1px solid #ddd;
      padding: 12px;
      overflow: auto;
      line-height: 1.4;
      page-break-inside: avoid;
    }
    pre code {
      background-color: transparent;
      border: none;
      padding: 0;
      font-size: 85%;
    }
    blockquote {
      border-left: 4px solid #ccc;
      padding: 8px 16px;
      margin: 16px 0;
      color: #666;
      background-color: #fafafa;
    }
    table {
      border-collapse: collapse;
      width: 100%;
      margin: 16px 0;
      page-break-inside: avoid;
    }
    table th, table td {
      border: 1px solid #ccc;
      padding: 8px 12px;
      text-align: left;
    }
    table th {
      background-color: #f0f0f0;
      font-weight: bold;
    }
    table tr:nth-child(even) {
      background-color: #fafafa;
    }
    ul, ol {
      padding-left: 2em;
      margin: 12px 0;
    }
    li {
      margin-bottom: 6px;
    }
    a {
      color: #0066cc;
      text-decoration: underline;
    }
    hr {
      border: none;
      border-top: 1px solid #ccc;
      margin: 20px 0;
    }
    img {
      max-width: 100%;
      height: auto;
      display: block;
      margin: 12px auto;
    }
    ${syntaxHighlightingCSS}
  `
};

/**
 * Available theme names
 */
const themeNames = Object.keys(themes);

/**
 * Gets CSS string for the specified theme
 * @param {string} themeName - Name of the theme
 * @returns {string} - CSS string for the theme
 * @throws {Error} - If theme name is invalid
 */
function getTheme(themeName) {
  if (!themeName || typeof themeName !== 'string') {
    throw new Error('Theme name must be a non-empty string');
  }

  const theme = themes[themeName];
  if (!theme) {
    throw new Error(
      `Invalid theme: ${themeName}. Available themes: ${themeNames.join(', ')}`
    );
  }

  return theme;
}

module.exports = {
  getTheme,
  themes: themeNames
};
