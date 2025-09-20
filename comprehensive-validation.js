const { Test } = require('@nestjs/testing');
const { AppModule } = require('./src/app.module');
const request = require('supertest');

async function validateAllEndpoints() {
  console.log('🚀 COMPREHENSIVE ENDPOINT VALIDATION');
  console.log('=====================================\n');

  let app;
  let testsPassed = 0;
  let totalTests = 0;
  const results = [];

  try {
    // Create test module
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    console.log('✅ NestJS Application initialized successfully\n');

    // TEST 1: Unsafe XSS Endpoint
    totalTests++;
    console.log('🔴 TEST 1: /unsafe-xss (XSS Vulnerability Demo)');
    console.log('   Testing with payload: <script>alert("Hacked!")</script>');
    try {
      const xssPayload = '<script>alert("Hacked!")</script>';
      const response = await request(app.getHttpServer())
        .get('/unsafe-xss')
        .query({ query: xssPayload })
        .expect(200);

      const expected = `<div>${xssPayload}</div>`;
      if (response.text === expected && response.text.includes('<script>')) {
        console.log('   ✅ PASS: Script tag reflected unescaped (demonstrates XSS vulnerability)');
        console.log(`   📄 Response: ${response.text}`);
        testsPassed++;
        results.push({ endpoint: 'unsafe-xss', status: 'PASS', type: 'Vulnerability Demo' });
      } else {
        console.log('   ❌ FAIL: Script tag not properly reflected');
        console.log(`   📄 Expected: ${expected}`);
        console.log(`   📄 Actual: ${response.text}`);
        results.push({ endpoint: 'unsafe-xss', status: 'FAIL', type: 'Vulnerability Demo' });
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
      results.push({ endpoint: 'unsafe-xss', status: 'ERROR', error: error.message });
    }

    // TEST 2: Safe XSS Endpoint
    totalTests++;
    console.log('\n🟢 TEST 2: /safe-xss (XSS Protection Demo)');
    console.log('   Testing with payload: <script>alert("Hacked!")</script>');
    try {
      const xssPayload = '<script>alert("Hacked!")</script>';
      const response = await request(app.getHttpServer())
        .get('/safe-xss')
        .query({ query: xssPayload })
        .expect(200);

      // Check if script tags are sanitized (converted to HTML entities or removed)
      const isSanitized = !response.text.includes('<script>') &&
                         (response.text.includes('&lt;script&gt;') ||
                          response.text.includes('script') ||
                          response.text === '<div></div>');

      if (isSanitized) {
        console.log('   ✅ PASS: Script tag properly sanitized (XSS protection working)');
        console.log(`   📄 Response: ${response.text}`);
        testsPassed++;
        results.push({ endpoint: 'safe-xss', status: 'PASS', type: 'Security Protection' });
      } else {
        console.log('   ❌ FAIL: Script tag not properly sanitized');
        console.log(`   📄 Response: ${response.text}`);
        results.push({ endpoint: 'safe-xss', status: 'FAIL', type: 'Security Protection' });
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
      results.push({ endpoint: 'safe-xss', status: 'ERROR', error: error.message });
    }

    // TEST 3: Unsafe Eval Endpoint - Simple Math
    totalTests++;
    console.log('\n🔴 TEST 3: /unsafe-eval (Code Injection Vulnerability Demo - Simple)');
    console.log('   Testing with code: 2+2');
    try {
      const response = await request(app.getHttpServer())
        .post('/unsafe-eval')
        .send({ code: '2+2' })
        .expect(200);

      if (response.body === 4) {
        console.log('   ✅ PASS: Simple arithmetic executed (demonstrates code execution)');
        console.log(`   📄 Response: ${response.body}`);
        testsPassed++;
        results.push({ endpoint: 'unsafe-eval-simple', status: 'PASS', type: 'Vulnerability Demo' });
      } else {
        console.log('   ❌ FAIL: Arithmetic not executed correctly');
        console.log(`   📄 Expected: 4, Actual: ${response.body}`);
        results.push({ endpoint: 'unsafe-eval-simple', status: 'FAIL', type: 'Vulnerability Demo' });
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
      results.push({ endpoint: 'unsafe-eval-simple', status: 'ERROR', error: error.message });
    }

    // TEST 4: Unsafe Eval Endpoint - Complex Expression
    totalTests++;
    console.log('\n🔴 TEST 4: /unsafe-eval (Code Injection Vulnerability Demo - Complex)');
    console.log('   Testing with code: Math.max(10, 20)');
    try {
      const response = await request(app.getHttpServer())
        .post('/unsafe-eval')
        .send({ code: 'Math.max(10, 20)' })
        .expect(200);

      if (response.body === 20) {
        console.log('   ✅ PASS: Complex expression executed (demonstrates dangerous code execution)');
        console.log(`   📄 Response: ${response.body}`);
        testsPassed++;
        results.push({ endpoint: 'unsafe-eval-complex', status: 'PASS', type: 'Vulnerability Demo' });
      } else {
        console.log('   ❌ FAIL: Complex expression not executed correctly');
        console.log(`   📄 Expected: 20, Actual: ${response.body}`);
        results.push({ endpoint: 'unsafe-eval-complex', status: 'FAIL', type: 'Vulnerability Demo' });
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
      results.push({ endpoint: 'unsafe-eval-complex', status: 'ERROR', error: error.message });
    }

    // TEST 5: Safe Eval Endpoint - Simple Math
    totalTests++;
    console.log('\n🟢 TEST 5: /safe-eval (Code Injection Protection Demo - Simple)');
    console.log('   Testing with code: 2+2');
    try {
      const response = await request(app.getHttpServer())
        .post('/safe-eval')
        .send({ code: '2+2' })
        .expect(200);

      if (response.body === 4) {
        console.log('   ✅ PASS: Safe arithmetic executed (secure code execution)');
        console.log(`   📄 Response: ${response.body}`);
        testsPassed++;
        results.push({ endpoint: 'safe-eval-simple', status: 'PASS', type: 'Security Protection' });
      } else {
        console.log('   ❌ FAIL: Safe arithmetic not executed correctly');
        console.log(`   📄 Expected: 4, Actual: ${response.body}`);
        results.push({ endpoint: 'safe-eval-simple', status: 'FAIL', type: 'Security Protection' });
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
      results.push({ endpoint: 'safe-eval-simple', status: 'ERROR', error: error.message });
    }

    // TEST 6: Safe Eval Endpoint - Complex Safe Expression
    totalTests++;
    console.log('\n🟢 TEST 6: /safe-eval (Code Injection Protection Demo - Complex Safe)');
    console.log('   Testing with code: (5*3)+2');
    try {
      const response = await request(app.getHttpServer())
        .post('/safe-eval')
        .send({ code: '(5*3)+2' })
        .expect(200);

      if (response.body === 17) {
        console.log('   ✅ PASS: Complex safe expression executed (secure validation working)');
        console.log(`   📄 Response: ${response.body}`);
        testsPassed++;
        results.push({ endpoint: 'safe-eval-complex-safe', status: 'PASS', type: 'Security Protection' });
      } else {
        console.log('   ❌ FAIL: Complex safe expression not executed correctly');
        console.log(`   📄 Expected: 17, Actual: ${response.body}`);
        results.push({ endpoint: 'safe-eval-complex-safe', status: 'FAIL', type: 'Security Protection' });
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
      results.push({ endpoint: 'safe-eval-complex-safe', status: 'ERROR', error: error.message });
    }

    // TEST 7: Safe Eval Endpoint - Dangerous Code Rejection
    totalTests++;
    console.log('\n🟢 TEST 7: /safe-eval (Dangerous Code Rejection)');
    console.log('   Testing with dangerous code: process.exit()');
    try {
      const response = await request(app.getHttpServer())
        .post('/safe-eval')
        .send({ code: 'process.exit()' })
        .expect(400);

      if (response.body.message === 'Unsafe code detected' || response.body.message === 'Invalid code') {
        console.log('   ✅ PASS: Dangerous code properly rejected (security working)');
        console.log(`   📄 Response: ${JSON.stringify(response.body)}`);
        testsPassed++;
        results.push({ endpoint: 'safe-eval-dangerous', status: 'PASS', type: 'Security Protection' });
      } else {
        console.log('   ❌ FAIL: Dangerous code not properly rejected');
        console.log(`   📄 Response: ${JSON.stringify(response.body)}`);
        results.push({ endpoint: 'safe-eval-dangerous', status: 'FAIL', type: 'Security Protection' });
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
      results.push({ endpoint: 'safe-eval-dangerous', status: 'ERROR', error: error.message });
    }

    // TEST 8: Safe Eval Endpoint - Function Call Rejection
    totalTests++;
    console.log('\n🟢 TEST 8: /safe-eval (Function Call Rejection)');
    console.log('   Testing with function call: console.log("hack")');
    try {
      const response = await request(app.getHttpServer())
        .post('/safe-eval')
        .send({ code: 'console.log("hack")' })
        .expect(400);

      if (response.body.message === 'Unsafe code detected' || response.body.message === 'Invalid code') {
        console.log('   ✅ PASS: Function calls properly rejected (security working)');
        console.log(`   📄 Response: ${JSON.stringify(response.body)}`);
        testsPassed++;
        results.push({ endpoint: 'safe-eval-functions', status: 'PASS', type: 'Security Protection' });
      } else {
        console.log('   ❌ FAIL: Function calls not properly rejected');
        console.log(`   📄 Response: ${JSON.stringify(response.body)}`);
        results.push({ endpoint: 'safe-eval-functions', status: 'FAIL', type: 'Security Protection' });
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
      results.push({ endpoint: 'safe-eval-functions', status: 'ERROR', error: error.message });
    }

  } catch (error) {
    console.log(`❌ CRITICAL ERROR: ${error.message}`);
    return;
  } finally {
    if (app) {
      await app.close();
    }
  }

  // Print comprehensive summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 COMPREHENSIVE VALIDATION SUMMARY');
  console.log('='.repeat(60));
  console.log(`📈 Total tests run: ${totalTests}`);
  console.log(`✅ Tests passed: ${testsPassed}`);
  console.log(`❌ Tests failed: ${totalTests - testsPassed}`);
  console.log(`📊 Success rate: ${Math.round((testsPassed / totalTests) * 100)}%`);

  console.log('\n🔍 ENDPOINT BREAKDOWN:');
  console.log('-'.repeat(40));

  const vulnerabilityDemos = results.filter(r => r.type === 'Vulnerability Demo');
  const securityProtections = results.filter(r => r.type === 'Security Protection');

  console.log('\n🔴 VULNERABILITY DEMONSTRATION ENDPOINTS:');
  vulnerabilityDemos.forEach(result => {
    const status = result.status === 'PASS' ? '✅' : '❌';
    console.log(`   ${status} ${result.endpoint}`);
  });

  console.log('\n🟢 SECURITY PROTECTION ENDPOINTS:');
  securityProtections.forEach(result => {
    const status = result.status === 'PASS' ? '✅' : '❌';
    console.log(`   ${status} ${result.endpoint}`);
  });

  if (testsPassed === totalTests) {
    console.log('\n🎉 ALL FOUR MAIN ENDPOINTS ARE WORKING AS EXPECTED!');
    console.log('\n✅ Security Demonstration Summary:');
    console.log('   🔴 /unsafe-xss: Properly demonstrates XSS vulnerability');
    console.log('   🟢 /safe-xss: Properly sanitizes and prevents XSS attacks');
    console.log('   🔴 /unsafe-eval: Properly demonstrates code injection vulnerability');
    console.log('   🟢 /safe-eval: Properly validates and prevents dangerous code execution');
    console.log('\n🚀 Your security demonstration application is fully functional!');
    console.log('💡 You can now safely demonstrate both vulnerabilities and their mitigations.');
  } else {
    console.log('\n⚠️  SOME ENDPOINTS NEED ATTENTION');
    console.log('Please review the failed tests above for details.');
  }

  console.log('\n' + '='.repeat(60));
}

// Execute validation
validateAllEndpoints().catch(console.error);
