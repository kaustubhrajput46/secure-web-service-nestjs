#!/usr/bin/env node

// Quick validation script that can run without terminal limitations
const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Quick Endpoint Validation');
console.log('============================\n');

// Function to run the direct validation
function runValidation() {
  return new Promise((resolve, reject) => {
    const nodePath = process.execPath;
    const scriptPath = path.join(__dirname, 'direct-validation.js');

    console.log('📋 Running direct endpoint validation...\n');

    const child = spawn(nodePath, [scriptPath], {
      stdio: 'inherit',
      cwd: __dirname
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Validation failed with exit code ${code}`));
      }
    });

    child.on('error', (error) => {
      reject(error);
    });
  });
}

// Run the validation
runValidation()
  .then(() => {
    console.log('\n✅ Validation completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Validation failed:', error.message);
    process.exit(1);
  });
