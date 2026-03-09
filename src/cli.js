const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');
const chalk = require('chalk');
const path = require('path');
const { version } = require('../package.json');
const { convert } = require('./converter');
const { validateInputFile, resolveOutputPath, loadCustomCSS, formatError } = require('./utils');
const config = require('./config');

function setupCLI() {
  const argv = yargs(hideBin(process.argv))
    .usage(chalk.bold('Usage: $0 <input...> [options]'))
    .command('$0 <input...>', 'Convert Markdown file(s) to PDF', (yargs) => {
      yargs
        .positional('input', {
          describe: 'Input Markdown file path(s)',
          type: 'string',
          array: true
        });
    })
    .option('theme', {
      alias: 't',
      type: 'string',
      description: 'Theme to use for styling',
      default: 'default',
      choices: ['default', 'technical', 'report', 'simple']
    })
    .option('config', {
      type: 'string',
      description: 'Path to JSON config file'
    })
    .option('css', {
      alias: 'c',
      type: 'string',
      description: 'Path to custom CSS file'
    })
    .option('margin', {
      alias: 'm',
      type: 'string',
      description: 'Page margins (e.g., "20mm" or "1in")',
      default: '20mm'
    })
    .option('paper-size', {
      alias: 'p',
      type: 'string',
      description: 'Paper size',
      default: 'A4',
      choices: ['A4', 'Letter', 'Legal']
    })
    .option('no-header-footer', {
      type: 'boolean',
      description: 'Disable headers and footers',
      default: false
    })
    .option('title', {
      type: 'string',
      description: 'Document title override'
    })
    .option('author', {
      type: 'string',
      description: 'Document author'
    })
    .option('verbose', {
      alias: 'v',
      type: 'boolean',
      description: 'Enable verbose output',
      default: false
    })
    .option('dry-run', {
      type: 'boolean',
      description: 'Validate and parse without rendering PDF (no Chrome needed)',
      default: false
    })
    .option('output-html', {
      type: 'boolean',
      description: 'Save intermediate HTML file alongside PDF',
      default: false
    })
    .option('output-dir', {
      alias: 'o',
      type: 'string',
      description: 'Output directory for batch conversion'
    })
    .option('output', {
      type: 'string',
      description: 'Output PDF file path (for single file conversion)'
    })
    .version(version)
    .help('help', 'Show help information')
    .alias('help', 'h')
    .example('$0 input.md --output output.pdf', 'Convert input.md to output.pdf')
    .example('$0 input.md', 'Convert input.md to input.pdf')
    .example('$0 input.md --theme technical', 'Use technical theme')
    .example('$0 input.md --css custom.css', 'Use custom CSS')
    .example('$0 input.md --config my-config.json', 'Use config file')
    .example('$0 *.md --output-dir ./pdfs/', 'Batch convert all .md files')
    .example('$0 file1.md file2.md file3.md', 'Convert multiple files')
    .example('$0 input.md --dry-run', 'Validate without rendering (fast)')
    .example('$0 input.md --output-html', 'Save HTML for debugging')
    .epilog(chalk.gray('For more information, visit: https://github.com/yourusername/md2pdf'))
    .wrap(Math.min(100, yargs().terminalWidth()))
    .strict()
    .parse();

  return argv;
}

async function runCLI() {
  try {
    const argv = setupCLI();
    const fs = require('fs-extra');

    // Normalize input to array
    const inputFiles = Array.isArray(argv.input) ? argv.input : [argv.input];
    const isBatchMode = inputFiles.length > 1 || argv.outputDir;

    // Validate that we have at least one input file
    if (inputFiles.length === 0) {
      console.error(chalk.red('Error: No input files specified'));
      process.exit(1);
    }

    // Validate output options
    if (inputFiles.length > 1 && argv.output && !argv.outputDir) {
      console.error(chalk.red('Error: Cannot specify --output with multiple input files. Use --output-dir instead.'));
      process.exit(1);
    }

    // Ensure output directory exists if specified
    if (argv.outputDir) {
      const outputDir = path.resolve(argv.outputDir);
      await fs.ensureDir(outputDir);
      if (argv.verbose) {
        console.log(chalk.blue(`Output directory: ${outputDir}`));
      }
    }

    // Load configuration once for all conversions
    const options = await config.fromArgs(argv);

    if (argv.verbose && argv.config) {
      console.log(chalk.blue(`Loaded config from: ${argv.config}`));
    } else if (argv.verbose) {
      const autoConfigPath = path.resolve(process.cwd(), '.md2pdf.json');
      if (await fs.pathExists(autoConfigPath)) {
        console.log(chalk.blue(`Loaded config from: .md2pdf.json`));
      }
    }

    // Load custom CSS if provided (override from config or CLI)
    if (argv.css || options.customCSS) {
      const cssPath = argv.css || options.customCSS;
      if (argv.verbose) {
        console.log(chalk.blue(`Loading custom CSS from: ${cssPath}`));
      }
      try {
        options.customCSS = await loadCustomCSS(cssPath);
      } catch (error) {
        console.error(chalk.red(`Error: ${error.message}`));
        process.exit(1);
      }
    }

    // Process files
    const results = {
      successful: [],
      failed: []
    };

    for (let i = 0; i < inputFiles.length; i++) {
      const inputFile = inputFiles[i];
      const fileIndex = i + 1;
      const totalFiles = inputFiles.length;

      try {
        // Resolve input path
        const inputPath = path.resolve(inputFile);

        // Validate input file
        if (argv.verbose) {
          console.log(chalk.blue(`[${fileIndex}/${totalFiles}] Validating ${inputFile}...`));
        }

        const inputValidation = await validateInputFile(inputPath);
        if (!inputValidation.valid) {
          throw new Error(inputValidation.error);
        }

        // Resolve output path
        let outputPath;
        if (argv.outputDir) {
          const outputDir = path.resolve(argv.outputDir);
          const baseName = path.basename(inputPath, path.extname(inputPath));
          outputPath = path.join(outputDir, `${baseName}.pdf`);
        } else if (argv.output) {
          outputPath = path.resolve(argv.output);
        } else {
          outputPath = resolveOutputPath(inputPath);
        }

        // Show progress for batch mode
        if (isBatchMode) {
          const fileIcon = '📄';
          console.log(chalk.cyan(`${fileIcon} [${fileIndex}/${totalFiles}] Converting ${path.basename(inputPath)}...`));
        } else {
          if (argv.dryRun) {
            console.log(chalk.cyan('Validating Markdown (dry run mode)...'));
          } else {
            console.log(chalk.cyan('Converting Markdown to PDF...'));
          }
        }

        if (argv.verbose) {
          console.log(chalk.gray(`  Input: ${inputPath}`));
          console.log(chalk.gray(`  Output: ${outputPath}`));
        }

        // Perform conversion with timing
        const startTime = Date.now();
        const result = await convert(inputPath, outputPath, options);
        const elapsedTime = ((Date.now() - startTime) / 1000).toFixed(1);

        // Success - store result
        results.successful.push({
          input: inputPath,
          output: outputPath,
          time: elapsedTime,
          size: result.stats?.outputSize || 0
        });

        // Show individual success message
        if (!isBatchMode) {
          if (!argv.dryRun) {
            console.log(chalk.green('✓ Conversion successful!'));
            console.log(chalk.gray(`Output: ${outputPath}`));
          } else {
            console.log(chalk.green('✓ Validation successful!'));
          }
        }

      } catch (error) {
        // Store failure
        results.failed.push({
          input: inputFile,
          error: formatError(error)
        });

        // Show error but continue with next file in batch mode
        if (isBatchMode) {
          console.error(chalk.red(`✗ [${fileIndex}/${totalFiles}] Failed: ${path.basename(inputFile)}`));
          console.error(chalk.red(`  ${formatError(error)}`));
        } else {
          // Single file mode: exit immediately
          throw error;
        }
      }
    }

    // Show batch summary
    if (isBatchMode) {
      console.log('');
      console.log(chalk.bold('Conversion Summary:'));
      console.log(chalk.green(`✅ ${results.successful.length} file(s) converted successfully`));

      if (results.failed.length > 0) {
        console.log(chalk.red(`❌ ${results.failed.length} file(s) failed`));
        console.log('');
        console.log(chalk.red('Failed files:'));
        results.failed.forEach(f => {
          console.log(chalk.red(`  • ${path.basename(f.input)}: ${f.error}`));
        });
      }

      // Exit with error if any files failed
      if (results.failed.length > 0) {
        process.exit(1);
      }
    }

  } catch (error) {
    console.error(chalk.red('Error: ') + formatError(error));
    if (error.stack && process.env.DEBUG) {
      console.error(chalk.gray(error.stack));
    }
    process.exit(1);
  }
}

module.exports = { setupCLI, runCLI };
