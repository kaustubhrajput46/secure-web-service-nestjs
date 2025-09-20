# Security Vulnerability Demo Guide

This guide demonstrates JavaScript code injection vulnerabilities and their mitigations in a NestJS web application.

## Overview

This application demonstrates two critical security vulnerabilities:
1. **Cross-Site Scripting (XSS)** - Malicious script injection into web pages
2. **Dynamic Code Evaluation** - Unsafe use of `eval()` function with user input

Each vulnerability is paired with its corresponding mitigation technique.

## Prerequisites

- Node.js installed
- The application running on port 3001
- Command line access (PowerShell, cmd, or bash)

## Starting the Application

1. Navigate to the project directory:
   ```bash
   cd "C:\secure-web-service"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run start:dev
   ```

4. Verify the server is running:
   ```bash
   curl http://localhost:3001
   ```
   **Expected Response:** `Hello World!`

---

## 🚨 Vulnerability 1: Cross-Site Scripting (XSS)

### What is XSS?
Cross-Site Scripting occurs when an application includes untrusted data in a web page without proper validation or escaping, allowing attackers to inject malicious scripts.

### Testing the Vulnerable Endpoint

**Endpoint:** `GET /unsafe-xss`

**Test Command:**
```bash
curl "http://localhost:3001/unsafe-xss?query=<script>alert('XSS Attack!')</script>"
```

**Expected Response:**
```html
<div><script>alert('XSS Attack!')</script></div>
```

**⚠️ What's Wrong:**
- The malicious script tag is directly injected into the HTML
- If this were rendered in a browser, the JavaScript would execute
- This allows attackers to steal cookies, session tokens, or perform actions on behalf of users

### Testing Additional XSS Payloads

Try these additional malicious payloads:

```bash
# JavaScript execution
curl "http://localhost:3001/unsafe-xss?query=<script>document.write('HACKED!')</script>"

# Image tag with JavaScript
curl "http://localhost:3001/unsafe-xss?query=<img src=x onerror=alert('XSS')>"

# Event handler injection
curl "http://localhost:3001/unsafe-xss?query=<div onmouseover=alert('XSS')>Hover me</div>"
```

---

## ✅ Mitigation 1: HTML Escaping

### Testing the Secure Endpoint

**Endpoint:** `GET /safe-xss`

**Test Command:**
```bash
curl "http://localhost:3001/safe-xss?query=<script>alert('XSS Attack!')</script>"
```

**Expected Response:**
```html
<div>&lt;script&gt;alert(&#39;XSS Attack!&#39;)&lt;/script&gt;</div>
```

**✅ What's Fixed:**
- `<` becomes `&lt;`
- `>` becomes `&gt;`
- `'` becomes `&#39;`
- `"` becomes `&quot;`
- The script cannot execute because it's treated as plain text

### Verify the Mitigation

Test with the same malicious payloads:

```bash
# All these should be safely escaped
curl "http://localhost:3001/safe-xss?query=<script>document.write('HACKED!')</script>"
curl "http://localhost:3001/safe-xss?query=<img src=x onerror=alert('XSS')>"
curl "http://localhost:3001/safe-xss?query=<div onmouseover=alert('XSS')>Hover me</div>"
```

---

## 🚨 Vulnerability 2: Dynamic Code Evaluation

### What is Unsafe eval()?
The `eval()` function executes JavaScript code represented as a string. When user input is passed to `eval()`, attackers can execute arbitrary code on the server.

### Testing the Vulnerable Endpoint

**Endpoint:** `POST /unsafe-eval`

**Basic Test Command:**
```bash
# PowerShell
Invoke-RestMethod -Uri "http://localhost:3001/unsafe-eval" -Method POST -Body '{"code":"2+3","query":"test"}' -ContentType "application/json"
```

**Expected Response:** `5`

### Testing Malicious Code Injection

**⚠️ DANGEROUS - Test in isolated environment only:**

```bash
# PowerShell - Try to access system information
Invoke-RestMethod -Uri "http://localhost:3001/unsafe-eval" -Method POST -Body '{"code":"process.version","query":"test"}' -ContentType "application/json"

# PowerShell - Try to access environment variables
Invoke-RestMethod -Uri "http://localhost:3001/unsafe-eval" -Method POST -Body '{"code":"Object.keys(process.env).length","query":"test"}' -ContentType "application/json"
```

**⚠️ What's Wrong:**
- Any JavaScript code can be executed on the server
- Attackers could read files, access databases, or crash the application
- No validation or sanitization of user input

---

## ✅ Mitigation 2: Safe Arithmetic Evaluation

### Testing the Secure Endpoint

**Endpoint:** `POST /safe-eval`

**Test Safe Arithmetic:**
```bash
# PowerShell - Test valid arithmetic
Invoke-RestMethod -Uri "http://localhost:3001/safe-eval" -Method POST -Body '{"code":"2+3","query":"test"}' -ContentType "application/json"

Invoke-RestMethod -Uri "http://localhost:3001/safe-eval" -Method POST -Body '{"code":"10*5-7","query":"test"}' -ContentType "application/json"

Invoke-RestMethod -Uri "http://localhost:3001/safe-eval" -Method POST -Body '{"code":"(15+5)/4","query":"test"}' -ContentType "application/json"
```

**Expected Responses:** `5`, `43`, `5`

### Testing Malicious Code Blocking

**Test Blocked Malicious Code:**
```bash
# PowerShell - These should all be blocked
Invoke-RestMethod -Uri "http://localhost:3001/safe-eval" -Method POST -Body '{"code":"console.log(\"hacked\")","query":"test"}' -ContentType "application/json"

Invoke-RestMethod -Uri "http://localhost:3001/safe-eval" -Method POST -Body '{"code":"process.exit()","query":"test"}' -ContentType "application/json"

Invoke-RestMethod -Uri "http://localhost:3001/safe-eval" -Method POST -Body '{"code":"alert(\"XSS\")","query":"test"}' -ContentType "application/json"

Invoke-RestMethod -Uri "http://localhost:3001/safe-eval" -Method POST -Body '{"code":"require(\"fs\")","query":"test"}' -ContentType "application/json"
```

**Expected Response for all:** `{"message":"Invalid code","error":"Bad Request","statusCode":400}`

**✅ What's Fixed:**
- Only numbers, operators (`+`, `-`, `*`, `/`), parentheses, and spaces are allowed
- Regular expression validation: `/^[0-9+\-*/ ().]+$/`
- Uses Function constructor instead of `eval()` for safer execution
- Any attempt to inject malicious code is blocked

---

## 🧪 Advanced Testing Scenarios

### Edge Cases for XSS Protection

```bash
# Test mixed content
curl "http://localhost:3001/safe-xss?query=Hello <script>alert('test')</script> World"

# Test encoded characters
curl "http://localhost:3001/safe-xss?query=%3Cscript%3Ealert%28%27test%27%29%3C%2Fscript%3E"

# Test multiple script tags
curl "http://localhost:3001/safe-xss?query=<script>alert(1)</script><script>alert(2)</script>"
```

### Edge Cases for Code Evaluation Protection

```bash
# PowerShell - Test arithmetic edge cases (should work)
Invoke-RestMethod -Uri "http://localhost:3001/safe-eval" -Method POST -Body '{"code":"1.5 + 2.3","query":"test"}' -ContentType "application/json"

Invoke-RestMethod -Uri "http://localhost:3001/safe-eval" -Method POST -Body '{"code":"100 / 3","query":"test"}' -ContentType "application/json"

# PowerShell - Test injection attempts (should be blocked)
Invoke-RestMethod -Uri "http://localhost:3001/safe-eval" -Method POST -Body '{"code":"1+1; console.log()","query":"test"}' -ContentType "application/json"

Invoke-RestMethod -Uri "http://localhost:3001/safe-eval" -Method POST -Body '{"code":"Math.random()","query":"test"}' -ContentType "application/json"
```

---

## 📊 Testing Results Summary

### Expected Test Results

| Test Type | Endpoint | Input | Expected Result | Security Status |
|-----------|----------|-------|-----------------|-----------------|
| XSS Vulnerable | `/unsafe-xss` | `<script>alert('XSS')</script>` | Raw script in HTML | ❌ Vulnerable |
| XSS Secure | `/safe-xss` | `<script>alert('XSS')</script>` | Escaped HTML entities | ✅ Protected |
| Eval Vulnerable | `/unsafe-eval` | `{"code":"2+3"}` | `5` | ❌ Vulnerable |
| Eval Vulnerable | `/unsafe-eval` | `{"code":"process.version"}` | Node.js version | ❌ Vulnerable |
| Eval Secure | `/safe-eval` | `{"code":"2+3"}` | `5` | ✅ Protected |
| Eval Secure | `/safe-eval` | `{"code":"console.log()"}` | Error 400 | ✅ Protected |

---

## 🛡️ Security Best Practices Demonstrated

### 1. Input Validation
- **Bad:** Accepting any user input without validation
- **Good:** Using regex patterns to allow only safe characters

### 2. Output Encoding
- **Bad:** Directly inserting user input into HTML
- **Good:** Escaping HTML entities to prevent script execution

### 3. Avoiding Dangerous Functions
- **Bad:** Using `eval()` with user input
- **Good:** Using `Function()` constructor with strict validation

### 4. Principle of Least Privilege
- **Bad:** Allowing any code execution
- **Good:** Restricting to only arithmetic operations

---

## 🔍 What to Look For

When testing, verify that:

1. **Vulnerable endpoints** actually execute/render malicious content
2. **Secure endpoints** properly sanitize and block malicious content
3. **Error messages** don't reveal sensitive information
4. **Valid operations** still work correctly after applying security measures

---

## 📝 Notes for Developers

This demo illustrates why:
- Never trust user input
- Always validate and sanitize data
- Use security headers (notice the Content-Security-Policy headers)
- Apply the principle of defense in depth
- Regular security testing is essential

**Remember:** Security is not a feature you add at the end—it must be built into every layer of your application!
