const { execSync } = require('child_process');
const path = require('path');

console.log('🚀 EXECUTING ENDPOINT VALIDATION');
console.log('=================================\n');

try {
  // Change to the project directory and run validation
  const projectDir = __dirname;
  console.log(`📁 Working directory: ${projectDir}\n`);

  // Execute the comprehensive validation
  console.log('🔄 Running comprehensive endpoint validation...\n');

  const result = execSync('node comprehensive-validation.js', {
    cwd: projectDir,
    encoding: 'utf8',
    stdio: 'pipe'
  });

  console.log(result);
  console.log('\n✅ Validation execution completed successfully!');

} catch (error) {
  console.error('❌ Validation execution failed:', error.message);
  if (error.stdout) {
    console.log('\n📄 Output received:');
    console.log(error.stdout);
  }
  if (error.stderr) {
    console.log('\n📄 Error details:');
    console.log(error.stderr);
  }
}
