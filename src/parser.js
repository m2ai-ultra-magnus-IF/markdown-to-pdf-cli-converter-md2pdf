const { marked } = require('marked');

/**
 * Markdown parser module - wraps marked library with clean interface
 */

/**
 * Extracts YAML frontmatter from markdown text
 * @param {string} markdownText - Raw markdown text
 * @returns {object} - { content, frontmatter }
 */
function extractFrontmatter(markdownText) {
  if (!markdownText || typeof markdownText !== 'string') {
    return { content: markdownText || '', frontmatter: null };
  }

  // Check for YAML frontmatter (--- at start, --- at end)
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
  const match = markdownText.match(frontmatterRegex);

  if (!match) {
    return { content: markdownText, frontmatter: null };
  }

  const frontmatterText = match[1];
  const content = match[2];

  // Parse YAML frontmatter (simple key-value pairs)
  const frontmatter = {};
  const lines = frontmatterText.split('\n');

  for (const line of lines) {
    const colonIndex = line.indexOf(':');
    if (colonIndex > 0) {
      const key = line.substring(0, colonIndex).trim();
      const value = line.substring(colonIndex + 1).trim();
      if (key && value) {
        frontmatter[key] = value;
      }
    }
  }

  return {
    content,
    frontmatter: Object.keys(frontmatter).length > 0 ? frontmatter : null
  };
}

/**
 * Detects if markdown contains code blocks
 * @param {string} markdownText - Markdown text
 * @returns {boolean} - True if code blocks found
 */
function hasCodeBlocks(markdownText) {
  return /```[\s\S]*?```|`[^`]+`/.test(markdownText);
}

/**
 * Detects if markdown contains tables
 * @param {string} markdownText - Markdown text
 * @returns {boolean} - True if tables found
 */
function hasTables(markdownText) {
  return /\|[\s\S]*?\|/.test(markdownText);
}

/**
 * Extracts language hints from code blocks
 * @param {string} markdownText - Markdown text
 * @returns {string[]} - Array of language identifiers
 */
function extractCodeLanguages(markdownText) {
  const languages = [];
  const codeBlockRegex = /```(\w+)/g;
  let match;

  while ((match = codeBlockRegex.exec(markdownText)) !== null) {
    const lang = match[1];
    if (lang && !languages.includes(lang)) {
      languages.push(lang);
    }
  }

  return languages;
}

/**
 * Parses markdown text to HTML
 * @param {string} markdownText - Markdown text to parse
 * @param {object} options - Parser options
 * @param {boolean} options.gfm - Enable GitHub Flavored Markdown (default: true)
 * @param {boolean} options.tables - Enable tables (default: true)
 * @param {boolean} options.breaks - Enable line breaks (default: false)
 * @param {boolean} options.extractMetadata - Extract frontmatter (default: true)
 * @returns {object} - { html, metadata: { frontmatter, hasCode, hasTables, languages } }
 */
function parse(markdownText, options = {}) {
  const {
    gfm = true,
    tables = true,
    breaks = false,
    extractMetadata = true
  } = options;

  // Validate input
  if (!markdownText || typeof markdownText !== 'string') {
    throw new Error('Invalid markdown text: must be a non-empty string');
  }

  if (markdownText.trim().length === 0) {
    throw new Error('Markdown text is empty');
  }

  // Extract frontmatter if requested
  let content = markdownText;
  let frontmatter = null;

  if (extractMetadata) {
    const extracted = extractFrontmatter(markdownText);
    content = extracted.content;
    frontmatter = extracted.frontmatter;
  }

  // Analyze content for features
  const hasCode = hasCodeBlocks(content);
  const hasTableContent = hasTables(content);
  const languages = extractCodeLanguages(content);

  // Configure marked options
  marked.setOptions({
    gfm,
    tables,
    breaks
  });

  // Parse markdown to HTML
  const html = marked(content);

  // Build rich metadata object
  const metadata = {
    frontmatter: frontmatter || {},
    hasCode,
    hasTables: hasTableContent,
    languages
  };

  // For backward compatibility, also include frontmatter fields at top level
  if (frontmatter) {
    Object.assign(metadata, frontmatter);
  }

  return {
    html,
    metadata
  };
}

module.exports = {
  parse,
  extractFrontmatter,
  hasCodeBlocks,
  hasTables,
  extractCodeLanguages
};
