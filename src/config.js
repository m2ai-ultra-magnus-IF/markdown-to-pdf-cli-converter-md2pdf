const fs = require('fs-extra');
const path = require('path');

/**
 * Configuration management module
 */

/**
 * Default configuration values
 */
const defaults = {
  theme: 'default',
  margin: '20mm',
  paperSize: 'A4',
  headerFooter: true,
  gfm: true,
  tables: true,
  breaks: false
};

/**
 * Valid paper sizes
 */
const validPaperSizes = ['A4', 'Letter', 'Legal'];

/**
 * Valid theme names
 */
const validThemes = ['default', 'technical', 'report', 'simple'];

/**
 * Validates a configuration object
 * @param {object} config - Configuration object to validate
 * @throws {Error} - If configuration is invalid
 */
function validate(config) {
  if (!config || typeof config !== 'object') {
    throw new Error('Configuration must be an object');
  }

  // Validate theme if provided
  if (config.theme !== undefined) {
    if (typeof config.theme !== 'string') {
      throw new Error('Configuration error: theme must be a string');
    }
    if (!validThemes.includes(config.theme)) {
      throw new Error(
        `Configuration error: invalid theme "${config.theme}". Valid themes: ${validThemes.join(', ')}`
      );
    }
  }

  // Validate margin if provided
  if (config.margin !== undefined) {
    if (typeof config.margin !== 'string') {
      throw new Error('Configuration error: margin must be a string (e.g., "20mm", "1in")');
    }
    // Basic validation for margin format (number + unit)
    if (!/^\d+(\.\d+)?(mm|cm|in|px)$/.test(config.margin)) {
      throw new Error(
        'Configuration error: margin must be in format like "20mm", "1in", "2cm", or "100px"'
      );
    }
  }

  // Validate paperSize if provided
  if (config.paperSize !== undefined) {
    if (typeof config.paperSize !== 'string') {
      throw new Error('Configuration error: paperSize must be a string');
    }
    if (!validPaperSizes.includes(config.paperSize)) {
      throw new Error(
        `Configuration error: invalid paperSize "${config.paperSize}". Valid sizes: ${validPaperSizes.join(', ')}`
      );
    }
  }

  // Validate headerFooter if provided
  if (config.headerFooter !== undefined) {
    if (typeof config.headerFooter !== 'boolean') {
      throw new Error('Configuration error: headerFooter must be a boolean');
    }
  }

  // Validate boolean parser options if provided
  const booleanOptions = ['gfm', 'tables', 'breaks'];
  for (const option of booleanOptions) {
    if (config[option] !== undefined && typeof config[option] !== 'boolean') {
      throw new Error(`Configuration error: ${option} must be a boolean`);
    }
  }

  // Validate customCSS if provided (should be string or null)
  if (config.customCSS !== undefined && config.customCSS !== null) {
    if (typeof config.customCSS !== 'string') {
      throw new Error('Configuration error: customCSS must be a string or null');
    }
  }
}

/**
 * Attempts to load configuration from .md2pdf.json in current directory
 * @returns {Promise<object|null>} - Configuration object or null if not found
 */
async function loadAutoConfig() {
  const autoConfigPath = path.resolve(process.cwd(), '.md2pdf.json');

  if (await fs.pathExists(autoConfigPath)) {
    try {
      return await fromFile(autoConfigPath);
    } catch (error) {
      // If auto-config fails to load, we'll just ignore it
      // to avoid breaking the CLI
      return null;
    }
  }

  return null;
}

/**
 * Converts command-line arguments to configuration object
 * Merge order: defaults < .md2pdf.json < CLI args
 * @param {object} args - Parsed yargs arguments
 * @returns {Promise<object>} - Configuration object merged with defaults
 */
async function fromArgs(args) {
  if (!args || typeof args !== 'object') {
    return { ...defaults };
  }

  // Start with defaults
  let baseConfig = { ...defaults };

  // Load auto-config if exists (unless explicit config file specified)
  if (!args.config) {
    const autoConfig = await loadAutoConfig();
    if (autoConfig) {
      baseConfig = { ...baseConfig, ...autoConfig };
    }
  }

  // Load explicit config file if specified
  if (args.config) {
    const fileConfig = await fromFile(args.config);
    baseConfig = { ...baseConfig, ...fileConfig };
  }

  // Apply CLI arguments (highest priority)
  const config = {
    ...baseConfig,
    theme: args.theme || baseConfig.theme,
    margin: args.margin || baseConfig.margin,
    paperSize: args.paperSize || args['paper-size'] || baseConfig.paperSize,
    headerFooter: args.noHeaderFooter !== undefined ? !args.noHeaderFooter : baseConfig.headerFooter,
    title: args.title || baseConfig.title || null,
    author: args.author || baseConfig.author || null,
    customCSS: args.css || args.customCSS || baseConfig.customCSS || null,
    verbose: args.verbose || baseConfig.verbose || false,
    gfm: args.gfm !== undefined ? args.gfm : baseConfig.gfm,
    tables: args.tables !== undefined ? args.tables : baseConfig.tables,
    breaks: args.breaks !== undefined ? args.breaks : baseConfig.breaks,
    dryRun: args.dryRun || baseConfig.dryRun || false,
    outputHtml: args.outputHtml || baseConfig.outputHtml || false
  };

  // Validate the final configuration
  validate(config);

  return config;
}

/**
 * Loads configuration from a JSON file
 * @param {string} configPath - Path to configuration file
 * @returns {Promise<object>} - Configuration object merged with defaults
 * @throws {Error} - If file cannot be read or parsed
 */
async function fromFile(configPath) {
  if (!configPath || typeof configPath !== 'string') {
    throw new Error('Configuration file path must be a non-empty string');
  }

  const resolvedPath = path.resolve(configPath);

  if (!(await fs.pathExists(resolvedPath))) {
    throw new Error(`Configuration file not found: ${configPath}`);
  }

  try {
    const fileContent = await fs.readFile(resolvedPath, 'utf8');
    const fileConfig = JSON.parse(fileContent);

    if (!fileConfig || typeof fileConfig !== 'object') {
      throw new Error('Configuration file must contain a valid JSON object');
    }

    // Merge with defaults
    const config = {
      ...defaults,
      ...fileConfig
    };

    // Validate the merged configuration
    validate(config);

    return config;
  } catch (error) {
    if (error.message.startsWith('Configuration')) {
      throw error;
    }
    throw new Error(`Failed to load configuration file: ${error.message}`, { cause: error });
  }
}

module.exports = {
  defaults,
  validate,
  fromArgs,
  fromFile,
  loadAutoConfig
};
