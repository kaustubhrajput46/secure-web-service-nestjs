const { Test } = require('@nestjs/testing');
const { AppModule } = require('./src/app.module');
const request = require('supertest');

async function validateEndpoints() {
  console.log('🚀 Starting Direct Endpoint Validation');
  console.log('=====================================\n');

  let app;
  let testsPassed = 0;
  let totalTests = 0;

  try {
    // Create test module
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    console.log('✅ Application initialized successfully\n');

    // Test 1: Unsafe XSS
    totalTests++;
    console.log('🧪 Test 1: /unsafe-xss with XSS payload');
    try {
      const xssPayload = '<script>alert("Hacked!")</script>';
      const response = await request(app.getHttpServer())
        .get('/unsafe-xss')
        .query({ query: xssPayload })
        .expect(200);

      const expected = `<div>${xssPayload}</div>`;
      if (response.text === expected && response.text.includes('<script>')) {
        console.log('   ✅ PASS: Script tag reflected unescaped (demonstrates vulnerability)');
        console.log(`   Response: ${response.text}`);
        testsPassed++;
      } else {
        console.log('   ❌ FAIL: Script tag not properly reflected');
        console.log(`   Expected: ${expected}`);
        console.log(`   Actual: ${response.text}`);
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
    }

    // Test 2: Safe XSS
    totalTests++;
    console.log('\n🧪 Test 2: /safe-xss with XSS payload');
    try {
      const xssPayload = '<script>alert("Hacked!")</script>';
      const response = await request(app.getHttpServer())
        .get('/safe-xss')
        .query({ query: xssPayload })
        .expect(200);

      if (!response.text.includes('<script>') &&
          (response.text.includes('&lt;script&gt;') || response.text.includes('script'))) {
        console.log('   ✅ PASS: Script tag properly sanitized');
        console.log(`   Response: ${response.text}`);
        testsPassed++;
      } else {
        console.log('   ❌ FAIL: Script tag not properly sanitized');
        console.log(`   Response: ${response.text}`);
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
    }

    // Test 3: Unsafe eval - safe arithmetic
    totalTests++;
    console.log('\n🧪 Test 3: /unsafe-eval with safe arithmetic');
    try {
      const response = await request(app.getHttpServer())
        .post('/unsafe-eval')
        .send({ code: '2+2' })
        .expect(200);

      if (response.body === 4) {
        console.log('   ✅ PASS: Arithmetic executed correctly');
        console.log(`   Response: ${response.body}`);
        testsPassed++;
      } else {
        console.log('   ❌ FAIL: Arithmetic not executed correctly');
        console.log(`   Expected: 4, Actual: ${response.body}`);
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
    }

    // Test 4: Unsafe eval - complex expression
    totalTests++;
    console.log('\n🧪 Test 4: /unsafe-eval with complex expression');
    try {
      const response = await request(app.getHttpServer())
        .post('/unsafe-eval')
        .send({ code: 'Math.max(10, 20)' })
        .expect(200);

      if (response.body === 20) {
        console.log('   ✅ PASS: Complex expression executed correctly (demonstrates vulnerability)');
        console.log(`   Response: ${response.body}`);
        testsPassed++;
      } else {
        console.log('   ❌ FAIL: Complex expression not executed correctly');
        console.log(`   Expected: 20, Actual: ${response.body}`);
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
    }

    // Test 5: Safe eval - safe arithmetic
    totalTests++;
    console.log('\n🧪 Test 5: /safe-eval with safe arithmetic');
    try {
      const response = await request(app.getHttpServer())
        .post('/safe-eval')
        .send({ code: '2+2' })
        .expect(200);

      if (response.body === 4) {
        console.log('   ✅ PASS: Safe arithmetic executed correctly');
        console.log(`   Response: ${response.body}`);
        testsPassed++;
      } else {
        console.log('   ❌ FAIL: Safe arithmetic not executed correctly');
        console.log(`   Expected: 4, Actual: ${response.body}`);
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
    }

    // Test 6: Safe eval - complex safe expression
    totalTests++;
    console.log('\n🧪 Test 6: /safe-eval with complex safe expression');
    try {
      const response = await request(app.getHttpServer())
        .post('/safe-eval')
        .send({ code: '(5*3)+2' })
        .expect(200);

      if (response.body === 17) {
        console.log('   ✅ PASS: Complex safe expression executed correctly');
        console.log(`   Response: ${response.body}`);
        testsPassed++;
      } else {
        console.log('   ❌ FAIL: Complex safe expression not executed correctly');
        console.log(`   Expected: 17, Actual: ${response.body}`);
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
    }

    // Test 7: Safe eval - dangerous code rejection
    totalTests++;
    console.log('\n🧪 Test 7: /safe-eval with dangerous code');
    try {
      const response = await request(app.getHttpServer())
        .post('/safe-eval')
        .send({ code: 'process.exit()' })
        .expect(400);

      if (response.body.message === 'Unsafe code detected' || response.body.message === 'Invalid code') {
        console.log('   ✅ PASS: Dangerous code properly rejected');
        console.log(`   Response: ${JSON.stringify(response.body)}`);
        testsPassed++;
      } else {
        console.log('   ❌ FAIL: Dangerous code not properly rejected');
        console.log(`   Response: ${JSON.stringify(response.body)}`);
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
    }

    // Test 8: Safe eval - function call rejection
    totalTests++;
    console.log('\n🧪 Test 8: /safe-eval with function calls');
    try {
      const response = await request(app.getHttpServer())
        .post('/safe-eval')
        .send({ code: 'console.log("hack")' })
        .expect(400);

      if (response.body.message === 'Unsafe code detected' || response.body.message === 'Invalid code') {
        console.log('   ✅ PASS: Function calls properly rejected');
        console.log(`   Response: ${JSON.stringify(response.body)}`);
        testsPassed++;
      } else {
        console.log('   ❌ FAIL: Function calls not properly rejected');
        console.log(`   Response: ${JSON.stringify(response.body)}`);
      }
    } catch (error) {
      console.log(`   ❌ ERROR: ${error.message}`);
    }

  } catch (error) {
    console.log(`❌ CRITICAL ERROR: ${error.message}`);
    return;
  } finally {
    if (app) {
      await app.close();
    }
  }

  // Print summary
  console.log('\n📊 VALIDATION SUMMARY');
  console.log('====================');
  console.log(`Total tests: ${totalTests}`);
  console.log(`Passed: ${testsPassed}`);
  console.log(`Failed: ${totalTests - testsPassed}`);

  if (testsPassed === totalTests) {
    console.log('\n🎉 ALL ENDPOINTS ARE WORKING AS EXPECTED!');
    console.log('\n✅ Security Demonstration Endpoints Validated:');
    console.log('   🔴 unsafe-xss: Properly demonstrates XSS vulnerability');
    console.log('   🟢 safe-xss: Properly sanitizes malicious scripts');
    console.log('   🔴 unsafe-eval: Properly demonstrates code injection vulnerability');
    console.log('   🟢 safe-eval: Properly validates and rejects dangerous code');
    console.log('\nYour security demo is ready! 🚀');
  } else {
    console.log('\n❌ SOME VALIDATIONS FAILED');
    console.log('Please check the endpoint implementations.');
  }
}

// Run validation
validateEndpoints().catch(console.error);
