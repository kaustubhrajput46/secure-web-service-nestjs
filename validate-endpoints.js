const http = require('http');
const querystring = require('querystring');

// Test configuration
const HOST = 'localhost';
const PORT = 3000;
const TIMEOUT = 5000;

let testResults = [];

function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data
        });
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.setTimeout(TIMEOUT, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    if (postData) {
      req.write(postData);
    }
    req.end();
  });
}

async function testEndpoint(name, options, postData, expectedBehavior) {
  try {
    console.log(`\n🧪 Testing ${name}...`);
    const response = await makeRequest(options, postData);

    const result = {
      name,
      success: false,
      statusCode: response.statusCode,
      response: response.body,
      expected: expectedBehavior,
      actual: null
    };

    // Parse response if it's JSON
    let parsedBody;
    try {
      parsedBody = JSON.parse(response.body);
      result.actual = parsedBody;
    } catch (e) {
      result.actual = response.body;
    }

    // Validate based on expected behavior
    switch (name) {
      case 'unsafe-xss':
        result.success = response.statusCode === 200 &&
                        response.body.includes('<script>alert("Hacked!")</script>') &&
                        response.body === '<div><script>alert("Hacked!")</script></div>';
        break;

      case 'safe-xss':
        result.success = response.statusCode === 200 &&
                        !response.body.includes('<script>') &&
                        response.body.includes('&lt;script&gt;') &&
                        response.body.includes('&lt;/script&gt;');
        break;

      case 'unsafe-eval-safe':
        result.success = response.statusCode === 200 && parsedBody === 4;
        break;

      case 'unsafe-eval-complex':
        result.success = response.statusCode === 200 && parsedBody === 20;
        break;

      case 'safe-eval-safe':
        result.success = response.statusCode === 200 && parsedBody === 4;
        break;

      case 'safe-eval-complex':
        result.success = response.statusCode === 200 && parsedBody === 17;
        break;

      case 'safe-eval-dangerous':
        result.success = response.statusCode === 400 &&
                        (parsedBody.message === 'Unsafe code detected' ||
                         parsedBody.message === 'Invalid code');
        break;
    }

    console.log(`   Status: ${response.statusCode}`);
    console.log(`   Response: ${typeof result.actual === 'object' ? JSON.stringify(result.actual) : result.actual}`);
    console.log(`   ✅ ${result.success ? 'PASS' : 'FAIL'}: ${expectedBehavior}`);

    testResults.push(result);
    return result;

  } catch (error) {
    console.log(`   ❌ ERROR: ${error.message}`);
    testResults.push({
      name,
      success: false,
      error: error.message,
      expected: expectedBehavior
    });
    return null;
  }
}

async function runAllTests() {
  console.log('🚀 Starting endpoint validation...\n');
  console.log('Testing server at http://localhost:3000');

  // Test 1: Unsafe XSS - should reflect script unescaped
  await testEndpoint(
    'unsafe-xss',
    {
      hostname: HOST,
      port: PORT,
      path: '/unsafe-xss?' + querystring.stringify({ query: '<script>alert("Hacked!")</script>' }),
      method: 'GET'
    },
    null,
    'Should reflect script tags unescaped (vulnerable)'
  );

  // Test 2: Safe XSS - should sanitize script tags
  await testEndpoint(
    'safe-xss',
    {
      hostname: HOST,
      port: PORT,
      path: '/safe-xss?' + querystring.stringify({ query: '<script>alert("Hacked!")</script>' }),
      method: 'GET'
    },
    null,
    'Should sanitize script tags with HTML entities'
  );

  // Test 3: Unsafe eval - safe arithmetic
  await testEndpoint(
    'unsafe-eval-safe',
    {
      hostname: HOST,
      port: PORT,
      path: '/unsafe-eval',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    },
    JSON.stringify({ code: '2+2' }),
    'Should execute arithmetic and return 4'
  );

  // Test 4: Unsafe eval - complex expression
  await testEndpoint(
    'unsafe-eval-complex',
    {
      hostname: HOST,
      port: PORT,
      path: '/unsafe-eval',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    },
    JSON.stringify({ code: 'Math.max(10, 20)' }),
    'Should execute Math.max and return 20'
  );

  // Test 5: Safe eval - safe arithmetic
  await testEndpoint(
    'safe-eval-safe',
    {
      hostname: HOST,
      port: PORT,
      path: '/safe-eval',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    },
    JSON.stringify({ code: '2+2' }),
    'Should execute safe arithmetic and return 4'
  );

  // Test 6: Safe eval - safe complex expression
  await testEndpoint(
    'safe-eval-complex',
    {
      hostname: HOST,
      port: PORT,
      path: '/safe-eval',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    },
    JSON.stringify({ code: '(5*3)+2' }),
    'Should execute safe expression and return 17'
  );

  // Test 7: Safe eval - dangerous code should be rejected
  await testEndpoint(
    'safe-eval-dangerous',
    {
      hostname: HOST,
      port: PORT,
      path: '/safe-eval',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    },
    JSON.stringify({ code: 'process.exit()' }),
    'Should reject dangerous code with 400 error'
  );

  // Print summary
  console.log('\n📊 TEST SUMMARY');
  console.log('================');

  const passed = testResults.filter(r => r.success).length;
  const total = testResults.length;

  console.log(`Total tests: ${total}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${total - passed}`);

  if (passed === total) {
    console.log('\n🎉 ALL ENDPOINTS ARE WORKING AS EXPECTED!');
    console.log('\n✅ XSS Protection:');
    console.log('   - unsafe-xss: Properly demonstrates XSS vulnerability');
    console.log('   - safe-xss: Properly sanitizes malicious scripts');
    console.log('\n✅ Code Injection Protection:');
    console.log('   - unsafe-eval: Properly demonstrates code injection vulnerability');
    console.log('   - safe-eval: Properly validates and executes only safe expressions');
  } else {
    console.log('\n❌ SOME TESTS FAILED - CHECK ENDPOINT IMPLEMENTATIONS');
    testResults.forEach(result => {
      if (!result.success) {
        console.log(`   ❌ ${result.name}: ${result.error || 'Assertion failed'}`);
      }
    });
  }
}

// Check if server is running first
async function checkServer() {
  try {
    await makeRequest({
      hostname: HOST,
      port: PORT,
      path: '/',
      method: 'GET'
    });
    console.log('✅ Server is running');
    return true;
  } catch (error) {
    console.log('❌ Server is not running. Please start with: npm start');
    console.log(`   Error: ${error.message}`);
    return false;
  }
}

async function main() {
  const serverRunning = await checkServer();
  if (serverRunning) {
    await runAllTests();
  }
}

main().catch(console.error);
