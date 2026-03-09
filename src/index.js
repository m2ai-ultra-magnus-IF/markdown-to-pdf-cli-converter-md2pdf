#!/usr/bin/env node

const { runCLI } = require('./cli');

// Handle top-level errors gracefully
process.on('unhandledRejection', (error) => {
  console.error('Unhandled error:', error.message);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error.message);
  process.exit(1);
});

// Run the CLI
runCLI().catch((error) => {
  console.error('Fatal error:', error.message);
  process.exit(1);
});
