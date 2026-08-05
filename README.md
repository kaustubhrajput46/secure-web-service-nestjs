<div align="center">
  <h1>🛡️ Secure Web Service</h1>
  <h3>Enterprise Security Vulnerability & Mitigation Framework</h3>
  
  <p>
    <img src="https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" />
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
    <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
    <img src="https://img.shields.io/badge/OWASP-000000?style=for-the-badge&logo=owasp&logoColor=white" />
  </p>
</div>

<hr/>

## 🎯 Executive Summary

This enterprise-grade NestJS application serves as a practical demonstration framework for identifying and mitigating critical web security vulnerabilities (aligned with OWASP Top 10). It highlights advanced defensive programming techniques including request sanitization, dynamic code evaluation prevention, and strict Content Security Policy (CSP) enforcement.

## 🏗️ Architecture & Request Flow

```mermaid
graph TD
    Client[Web Client / API Consumer] -->|HTTP Request| Helmet[Helmet Security Middleware]
    Helmet -->|CSP / XSS Headers| Validator[class-validator DTOs]
    Validator -->|Sanitized Input| Controller[NestJS Controller]
    
    subgraph Mitigation Layer
        Controller -->|Unsafe Route| Vulnerable[Vulnerable Implementation]
        Controller -->|Safe Route| Secure[Secure Implementation]
    end
    
    Vulnerable -.->|Potential Exploit| Exploit[XSS / Eval Injection]
    Secure -->|Blocked/Escaped| Safe[Safe Response]
```

## 🚨 Security Vulnerabilities Demonstrated

### 1. Cross-Site Scripting (XSS)
- **Vulnerable Endpoint**: `/unsafe-xss` - Directly injects user input into HTML
- **Secure Endpoint**: `/safe-xss` - Properly escapes HTML entities

### 2. Dynamic Code Evaluation 
- **Vulnerable Endpoint**: `/unsafe-eval` - Uses `eval()` with user input
- **Secure Endpoint**: `/safe-eval` - Validates input and uses safer alternatives

## 🛠 Technology Stack

- **Framework**: NestJS (Node.js)
- **Language**: TypeScript
- **Security**: Helmet middleware for security headers
- **Validation**: class-validator for input validation
- **Development**: ESLint, Prettier for code quality

## 📋 Prerequisites

- Node.js (version 18.14.0 or higher)
- npm (version 9.3.1 or higher)
- Command line interface (PowerShell, cmd, or bash)

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd secure-web-service
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start the Application
```bash
# Development mode with auto-reload
npm run start:dev

# Production mode
npm run start:prod

# Watch mode
npm run start
```

### 4. Verify Installation
```bash
curl http://localhost:3001
# Expected response: "Hello World!"
```

## 📚 API Endpoints

### Basic Endpoint
- **GET** `/` - Returns a simple "Hello World!" message

### XSS Demonstration
- **GET** `/unsafe-xss?query=<input>` - ⚠️ Vulnerable to XSS attacks
- **GET** `/safe-xss?query=<input>` - ✅ Protected against XSS attacks

### Code Evaluation Demonstration  
- **POST** `/unsafe-eval` - ⚠️ Vulnerable to code injection
- **POST** `/safe-eval` - ✅ Protected against code injection

#### Request Body Format for Eval Endpoints:
```json
{
  "code": "2+3",
  "query": "test"
}
```

## 🧪 Testing the Application

### Option 1: Use the Demo Guide
Follow the comprehensive step-by-step instructions in [`DEMO_GUIDE.md`](./DEMO_GUIDE.md) for detailed testing scenarios.

### Option 2: Quick Manual Tests

#### Test XSS Vulnerability
```bash
# Vulnerable endpoint - script will be injected
curl "http://localhost:3001/unsafe-xss?query=<script>alert('XSS')</script>"

# Secure endpoint - script will be escaped
curl "http://localhost:3001/safe-xss?query=<script>alert('XSS')</script>"
```

#### Test Code Evaluation Vulnerability
```bash
# PowerShell - Vulnerable endpoint
Invoke-RestMethod -Uri "http://localhost:3001/unsafe-eval" -Method POST -Body '{"code":"2+3","query":"test"}' -ContentType "application/json"

# PowerShell - Secure endpoint  
Invoke-RestMethod -Uri "http://localhost:3001/safe-eval" -Method POST -Body '{"code":"2+3","query":"test"}' -ContentType "application/json"
```

### Option 3: Automated Testing
```bash
# Run unit tests
npm run test

# Run end-to-end tests
npm run test:e2e

# Run test coverage
npm run test:cov

# Run comprehensive security validation
npm run validate

# Run quick security validation
npm run validate:quick
```

## 🔒 Security Features Implemented

### 1. Helmet Middleware
- Content Security Policy (CSP)
- Cross-Origin Resource Policy
- X-Frame-Options protection
- And many other security headers

### 2. Input Validation
- class-validator for DTO validation
- Whitelist validation to reject unknown properties
- Type-safe input handling

### 3. XSS Prevention
- HTML entity escaping
- Input sanitization
- Safe output rendering

### 4. Code Injection Prevention
- Regular expression validation for arithmetic expressions
- Function constructor instead of eval()
- Strict input filtering

## 📁 Project Structure

```
secure-web-service/
├── src/
│   ├── app.controller.ts      # Main controller with all endpoints
│   ├── app.service.ts         # Application service
│   ├── app.module.ts          # Root module
│   ├── main.ts                # Application entry point
│   └── dto/
│       └── input.dto.ts       # Data Transfer Object for validation
├── test/                      # Test files
├── DEMO_GUIDE.md              # Step-by-step testing guide
├── README.md                  # This file
├── package.json               # Dependencies and scripts
└── tsconfig.json              # TypeScript configuration
```

## 🎓 Educational Value

This application demonstrates:

### Common Vulnerabilities
- How XSS attacks work and why they're dangerous
- How code injection attacks can compromise servers
- Real-world examples of vulnerable code

### Security Best Practices
- Input validation and sanitization
- Output encoding and escaping
- Principle of least privilege
- Defense in depth strategy

### Secure Coding Techniques
- Using security middleware
- Implementing proper validation
- Safe alternatives to dangerous functions
- Error handling without information disclosure

## ⚠️ Important Security Notes

### For Educational Use Only
- This application contains **intentionally vulnerable** endpoints
- Never deploy vulnerable endpoints to production
- Use only in isolated, controlled environments

### Production Security Checklist
- [ ] Remove all vulnerable endpoints
- [ ] Implement comprehensive input validation
- [ ] Use Content Security Policy headers
- [ ] Enable HTTPS/TLS encryption
- [ ] Implement proper authentication and authorization
- [ ] Use security scanning tools
- [ ] Conduct regular security audits

## 🛠 Development Commands

```bash
# Start development server
npm run start:dev

# Build the application
npm run build

# Format code
npm run format

# Lint code
npm run lint

# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Generate test coverage
npm run test:cov
```

## 🐛 Troubleshooting

### Port Already in Use
If port 3001 is already in use:
1. Change the port in `src/main.ts`
2. Or kill the process using the port:
   ```bash
   # Windows
   netstat -ano | findstr :3001
   taskkill /PID <process-id> /F
   
   # macOS/Linux
   lsof -ti:3001 | xargs kill -9
   ```

### Dependencies Issues
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Compilation Errors
```bash
# Clean build
npm run build

# Check TypeScript configuration
npx tsc --noEmit
```

## 📖 Learning Resources

### Security References
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [NestJS Security Documentation](https://docs.nestjs.com/security/helmet)

### Related Documentation
- [NestJS Documentation](https://docs.nestjs.com/)
- [class-validator Documentation](https://github.com/typestack/class-validator)
- [Helmet.js Documentation](https://helmetjs.github.io/)

## 🤝 Contributing

This is an educational project. If you find issues or have suggestions:

1. Check existing issues
2. Create a detailed issue report
3. Submit pull requests with clear descriptions
4. Follow the existing code style and conventions

## 📄 License

This project is for educational purposes. Please ensure you understand the security implications before using any code in production environments.

## ⭐ Acknowledgments

- NestJS team for the excellent framework
- OWASP for security best practices documentation
- Security community for vulnerability research and education

---

**⚠️ Disclaimer**: This application contains intentionally vulnerable code for educational purposes. Do not use vulnerable code patterns in production applications. Always follow security best practices and conduct thorough security testing.
