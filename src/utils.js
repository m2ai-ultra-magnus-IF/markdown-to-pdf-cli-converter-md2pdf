const fs = require('fs-extra');
const path = require('path');

/**
 * Validates that the input file exists and has a .md extension
 * @param {string} filePath - Path to the input file
 * @returns {Promise<object>} - { valid: boolean, error?: string }
 */
async function validateInputFile(filePath) {
  // Check if file exists
  const exists = await fs.pathExists(filePath);
  if (!exists) {
    return {
      valid: false,
      error: `Input file does not exist: ${filePath}`
    };
  }

  // Check if it's a file (not a directory)
  const stats = await fs.stat(filePath);
  if (!stats.isFile()) {
    return {
      valid: false,
      error: `Input path is not a file: ${filePath}`
    };
  }

  // Check file extension
  const ext = path.extname(filePath).toLowerCase();
  if (ext !== '.md' && ext !== '.markdown') {
    return {
      valid: false,
      error: `Input file must be a Markdown file (.md or .markdown): ${filePath}`
    };
  }

  return { valid: true };
}

/**
 * Resolves the output path based on input path and optional output parameter
 * @param {string} inputPath - Path to the input file
 * @param {string} outputPath - Optional output path
 * @returns {string} - Resolved output path
 */
function resolveOutputPath(inputPath, outputPath) {
  let resolved;

  if (outputPath) {
    resolved = path.resolve(outputPath);
  } else {
    // Default: same name as input but with .pdf extension
    const inputDir = path.dirname(inputPath);
    const inputName = path.basename(inputPath, path.extname(inputPath));
    resolved = path.join(inputDir, `${inputName}.pdf`);
  }

  // Ensure .pdf extension
  if (!resolved.endsWith('.pdf')) {
    resolved = resolved + '.pdf';
  }

  return resolved;
}

/**
 * Loads custom CSS from a file
 * @param {string} cssPath - Path to the CSS file
 * @returns {Promise<string>} - CSS content
 * @throws {Error} - If file cannot be read
 */
async function loadCustomCSS(cssPath) {
  if (!cssPath || typeof cssPath !== 'string') {
    throw new Error('CSS path must be a non-empty string');
  }

  const resolvedPath = path.resolve(cssPath);

  if (!(await fs.pathExists(resolvedPath))) {
    throw new Error(`CSS file not found: ${cssPath}`);
  }

  try {
    const css = await fs.readFile(resolvedPath, 'utf8');
    return css;
  } catch (error) {
    throw new Error(`Failed to read CSS file: ${error.message}`, { cause: error });
  }
}

/**
 * Formats an error message for CLI output
 * @param {Error|string} error - Error object or message
 * @returns {string} - Formatted error message
 */
function formatError(error) {
  if (typeof error === 'string') {
    return error;
  }

  if (error.message) {
    return error.message;
  }

  return 'An unknown error occurred';
}

/**
 * Escapes HTML special characters to prevent XSS
 * @param {string} str - String to escape
 * @returns {string} - Escaped string
 */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Finds an available Chrome/Chromium executable path
 * @returns {Promise<string|null>} - Path to Chrome executable or null if not found
 */
async function findChrome() {
  const { execSync } = require('child_process');

  // Check CHROME_PATH environment variable first
  if (process.env.CHROME_PATH && await fs.pathExists(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }

  // Common Chrome/Chromium paths on different systems
  const possiblePaths = [
    // Linux
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/snap/bin/chromium',
    // macOS
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    // Windows
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ];

  // Check common paths first
  for (const chromePath of possiblePaths) {
    if (await fs.pathExists(chromePath)) {
      return chromePath;
    }
  }

  // Try using 'which' command on Unix-like systems
  // Hardcoded allowlist to prevent command injection
  const allowedCommands = ['chromium-browser', 'chromium', 'google-chrome', 'google-chrome-stable'];
  for (const cmd of allowedCommands) {
    // Validate cmd is from the allowlist (defense in depth)
    if (!allowedCommands.includes(cmd)) continue;

    try {
      const result = execSync(`which ${cmd}`, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
      const chromePath = result.trim();
      if (chromePath && await fs.pathExists(chromePath)) {
        return chromePath;
      }
    } catch (error) {
      // Command not found, continue
    }
  }

  return null;
}

module.exports = {
  validateInputFile,
  resolveOutputPath,
  loadCustomCSS,
  formatError,
  findChrome,
  escapeHtml
};
