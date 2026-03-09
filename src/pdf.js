const fs = require('fs-extra');
const path = require('path');
const puppeteer = require('puppeteer-core');
const { findChrome: utilsFindChrome } = require('./utils');

/**
 * PDF renderer module - converts HTML to PDF using Puppeteer
 */

/**
 * Finds Chrome/Chromium executable path
 * Delegates to utils.js for implementation
 * @returns {Promise<string|null>} - Path to Chrome executable or null if not found
 */
async function findChrome() {
  return await utilsFindChrome();
}

/**
 * Validates Chrome path exists and is accessible
 * @param {string} chromePath - Path to Chrome executable
 * @throws {Error} - If Chrome path is invalid or not found
 */
async function validateChromePath(chromePath) {
  if (!chromePath || typeof chromePath !== 'string') {
    throw new Error(
      'Chrome/Chromium not found. Please install Chromium:\n' +
      '  • Ubuntu/Debian: sudo apt-get install chromium-browser\n' +
      '  • Fedora: sudo dnf install chromium\n' +
      '  • macOS: brew install --cask chromium\n' +
      '  • Or download from: https://www.chromium.org/getting-involved/download-chromium\n' +
      '  • Or set CHROME_PATH environment variable'
    );
  }

  if (!(await fs.pathExists(chromePath))) {
    throw new Error(
      `Chrome executable not found at: ${chromePath}\n` +
      'Please install Chromium or set CHROME_PATH environment variable'
    );
  }
}

/**
 * Renders HTML content to PDF file
 * @param {string} htmlContent - Complete HTML document string
 * @param {string} outputPath - Path to output PDF file
 * @param {object} options - PDF rendering options
 * @param {string} options.margin - Page margins (e.g., "20mm", "1in")
 * @param {string} options.paperSize - Paper size (A4, Letter, Legal)
 * @param {boolean} options.headerFooter - Enable header/footer with page numbers
 * @param {string} options.chromePath - Optional path to Chrome executable
 * @param {boolean} options.verbose - Enable verbose logging
 * @returns {Promise<string>} - Path to the output PDF file
 */
async function render(htmlContent, outputPath, options = {}) {
  const {
    margin = '20mm',
    paperSize = 'A4',
    headerFooter = true,
    chromePath = null,
    verbose = false
  } = options;

  // Validate inputs
  if (!htmlContent || typeof htmlContent !== 'string') {
    throw new Error('HTML content must be a non-empty string');
  }

  if (!outputPath || typeof outputPath !== 'string') {
    throw new Error('Output path must be a non-empty string');
  }

  // Resolve output path
  const resolvedOutputPath = path.resolve(outputPath);

  // Ensure output directory exists
  await fs.ensureDir(path.dirname(resolvedOutputPath));

  // Find Chrome executable
  const chromeExecutable = chromePath || await findChrome();
  await validateChromePath(chromeExecutable);

  if (verbose) {
    console.log(`Using Chrome at: ${chromeExecutable}`);
  }

  let browser = null;
  try {
    // Make sandbox flags configurable via environment variable for security
    const sandboxArgs = process.env.DISABLE_SANDBOX === 'true'
      ? ['--no-sandbox', '--disable-setuid-sandbox']
      : [];

    if (verbose) {
      console.log('Launching headless browser...');
    }

    // Launch Puppeteer
    browser = await puppeteer.launch({
      executablePath: chromeExecutable,
      headless: true,
      args: sandboxArgs
    });

    const page = await browser.newPage();

    // Set the HTML content
    await page.setContent(htmlContent, {
      waitUntil: 'networkidle0'
    });

    if (verbose) {
      console.log('Rendering PDF...');
    }

    // Configure PDF options
    const pdfOptions = {
      path: resolvedOutputPath,
      format: paperSize,
      margin: {
        top: margin,
        right: margin,
        bottom: margin,
        left: margin
      },
      printBackground: true
    };

    // Add header and footer if enabled
    if (headerFooter) {
      pdfOptions.displayHeaderFooter = true;
      pdfOptions.headerTemplate = '<div></div>';
      pdfOptions.footerTemplate = `
        <div style="font-size: 10px; text-align: center; width: 100%; color: #666;">
          <span class="pageNumber"></span> / <span class="totalPages"></span>
        </div>
      `;
    }

    // Generate PDF
    await page.pdf(pdfOptions);

    if (verbose) {
      console.log('PDF generated successfully');
    }

    return resolvedOutputPath;

  } catch (error) {
    throw new Error(`PDF rendering failed: ${error.message}`, { cause: error });
  } finally {
    // Always cleanup browser resources
    if (browser) {
      await browser.close();
    }
  }
}

module.exports = {
  render,
  findChrome
};
