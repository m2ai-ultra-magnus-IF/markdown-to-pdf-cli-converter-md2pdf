const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');
const parser = require('./parser');
const styles = require('./styles');
const html = require('./html');
const pdf = require('./pdf');

// Rough estimate for page count calculation (bytes per page)
const ESTIMATED_BYTES_PER_PAGE = 3000;

// Large file threshold (100KB)
const LARGE_FILE_THRESHOLD = 100 * 1024;

/**
 * Converts a Markdown file to PDF
 * @param {string} inputPath - Path to the input Markdown file
 * @param {string} outputPath - Path to the output PDF file
 * @param {object} options - Conversion options
 * @returns {Promise<object>} - { success: boolean, htmlDocument: string, stats: object }
 */
async function convert(inputPath, outputPath, options = {}) {
  const {
    theme = 'default',
    customCSS = null,
    margin = '20mm',
    paperSize = 'A4',
    headerFooter = true,
    title = null,
    author = null,
    verbose = false,
    dryRun = false,
    outputHtml = false
  } = options;

  let htmlDocument = '';
  const stats = {
    inputSize: 0,
    htmlSize: 0,
    outputSize: 0,
    startTime: Date.now()
  };

  try {
    // Read the Markdown file
    console.log(chalk.cyan(`📖 Reading ${path.basename(inputPath)}...`));
    const markdown = await fs.readFile(inputPath, 'utf8');
    stats.inputSize = Buffer.byteLength(markdown, 'utf8');

    // Validate markdown content is not empty
    if (!markdown || markdown.trim().length === 0) {
      throw new Error('Input file is empty or contains no content');
    }

    // Warn about large files
    if (stats.inputSize > LARGE_FILE_THRESHOLD) {
      const sizeKB = (stats.inputSize / 1024).toFixed(1);
      console.log(chalk.yellow(`⚠️  Large file detected (${sizeKB} KB) — conversion may take longer`));
    }

    if (verbose) {
      console.log(chalk.gray(`   Input size: ${stats.inputSize} bytes`));
    }

    // Parse Markdown to HTML using parser module
    console.log(chalk.cyan('🔄 Parsing markdown...'));
    const { html: htmlContent, metadata } = parser.parse(markdown);

    if (verbose && metadata) {
      console.log(chalk.gray(`   Found metadata: ${Object.keys(metadata).join(', ')}`));
    }

    // Get theme CSS from styles module
    console.log(chalk.cyan(`🎨 Applying theme: ${theme}...`));
    const themeCss = styles.getTheme(theme);

    // Generate complete HTML document using html module
    const docTitle = title || metadata?.title || path.basename(inputPath, path.extname(inputPath));
    const docAuthor = author || metadata?.author;

    htmlDocument = html.generate(htmlContent, {
      title: docTitle,
      author: docAuthor,
      theme,
      css: themeCss,
      customCSS
    });

    stats.htmlSize = Buffer.byteLength(htmlDocument, 'utf8');

    if (verbose) {
      console.log(chalk.gray(`   HTML size: ${stats.htmlSize} bytes`));
    }

    // Output HTML if requested
    if (outputHtml) {
      let htmlOutputPath = outputPath.replace(/\.pdf$/i, '.html');
      // If output didn't have .pdf extension, just add .html before any extension
      if (htmlOutputPath === outputPath) {
        const ext = path.extname(outputPath);
        if (ext) {
          htmlOutputPath = outputPath.replace(new RegExp(ext + '$'), '.html');
        } else {
          htmlOutputPath = outputPath + '.html';
        }
      }
      await fs.writeFile(htmlOutputPath, htmlDocument, 'utf8');
      console.log(chalk.green(`✅ HTML saved: ${htmlOutputPath}`));
    }

    // Skip PDF rendering if dry run
    if (dryRun) {
      console.log(chalk.yellow('🏁 Dry run mode - skipping PDF rendering'));
      const estimatedPages = Math.ceil(stats.htmlSize / ESTIMATED_BYTES_PER_PAGE);
      console.log(chalk.gray(`   Estimated pages: ${estimatedPages}`));
      console.log(chalk.gray(`   Would output to: ${outputPath}`));
      return { success: true, htmlDocument, stats };
    }

    // Render to PDF using pdf module
    console.log(chalk.cyan('🖨️  Rendering PDF...'));
    await pdf.render(htmlDocument, outputPath, {
      margin,
      paperSize,
      headerFooter,
      verbose
    });

    // Get output file size
    const pdfStats = await fs.stat(outputPath);
    stats.outputSize = pdfStats.size;

    // Calculate elapsed time
    const elapsedTime = ((Date.now() - stats.startTime) / 1000).toFixed(1);

    // Format file size
    const formatSize = (bytes) => {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    console.log(chalk.green(`✅ Created ${path.basename(outputPath)} (${formatSize(stats.outputSize)}) in ${elapsedTime}s`));

    return { success: true, htmlDocument, stats };

  } catch (error) {
    // Enhance error messages with context
    let errorMessage = error.message;

    // Check for specific error conditions
    if (error.message.includes('Chrome') || error.message.includes('chrome')) {
      errorMessage =
        'Chrome/Chromium not found. To install:\n' +
        '  • Ubuntu/Debian: sudo apt-get install chromium-browser\n' +
        '  • Fedora: sudo dnf install chromium\n' +
        '  • macOS: brew install --cask chromium\n' +
        '  • Windows: Download from https://www.chromium.org/getting-involved/download-chromium\n' +
        '  • Or set CHROME_PATH environment variable to your Chrome executable';
    } else if (error.code === 'ENOENT') {
      errorMessage = `File not found: ${error.path || inputPath}`;
    } else if (error.code === 'EACCES') {
      errorMessage = `Permission denied: ${error.path || outputPath}`;
    } else if (stats.inputSize > 10 * 1024 * 1024) {
      errorMessage = `Input file is very large (${(stats.inputSize / (1024 * 1024)).toFixed(1)} MB). This may cause memory issues. Consider splitting the document.`;
    }

    // Check if output directory doesn't exist
    const outputDir = path.dirname(outputPath);
    if (!(await fs.pathExists(outputDir))) {
      errorMessage += `\n\nOutput directory does not exist: ${outputDir}\nCreate it with: mkdir -p "${outputDir}"`;
    }

    // Re-throw with enhanced context
    throw new Error(`Conversion failed: ${errorMessage}`, { cause: error });
  }
}

module.exports = {
  convert
};
