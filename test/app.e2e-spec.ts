import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  describe('XSS Endpoints', () => {
    const xssPayload = '<script>alert("Hacked!")</script>';

    it('/unsafe-xss should reflect script tags unescaped', () => {
      return request(app.getHttpServer())
        .get('/unsafe-xss')
        .query({ query: xssPayload })
        .expect(200)
        .expect((res) => {
          expect(res.text).toContain('<script>alert("Hacked!")</script>');
          expect(res.text).toBe(`<div>${xssPayload}</div>`);
        });
    });

    it('/safe-xss should sanitize script tags', () => {
      return request(app.getHttpServer())
        .get('/safe-xss')
        .query({ query: xssPayload })
        .expect(200)
        .expect((res) => {
          expect(res.text).not.toContain('<script>');
          expect(res.text).toContain('&lt;script&gt;');
          expect(res.text).toContain('alert("Hacked!")');
          expect(res.text).toContain('&lt;/script&gt;');
        });
    });
  });

  describe('Eval Endpoints', () => {
    it('/unsafe-eval should execute safe arithmetic', () => {
      return request(app.getHttpServer())
        .post('/unsafe-eval')
        .send({ code: '2+2' })
        .expect(200)
        .expect((res) => {
          expect(res.body).toBe(4);
        });
    });

    it('/unsafe-eval should execute complex expressions', () => {
      return request(app.getHttpServer())
        .post('/unsafe-eval')
        .send({ code: 'Math.max(10, 20)' })
        .expect(200)
        .expect((res) => {
          expect(res.body).toBe(20);
        });
    });

    it('/safe-eval should execute safe arithmetic', () => {
      return request(app.getHttpServer())
        .post('/safe-eval')
        .send({ code: '2+2' })
        .expect(200)
        .expect((res) => {
          expect(res.body).toBe(4);
        });
    });

    it('/safe-eval should execute safe expressions with parentheses', () => {
      return request(app.getHttpServer())
        .post('/safe-eval')
        .send({ code: '(5*3)+2' })
        .expect(200)
        .expect((res) => {
          expect(res.body).toBe(17);
        });
    });

    it('/safe-eval should reject unsafe code with function calls', () => {
      return request(app.getHttpServer())
        .post('/safe-eval')
        .send({ code: 'process.exit()' })
        .expect(400)
        .expect((res) => {
          expect(res.body.message).toBe('Unsafe code detected');
        });
    });

    it('/safe-eval should reject code with variables', () => {
      return request(app.getHttpServer())
        .post('/safe-eval')
        .send({ code: 'var x = 5; x+1' })
        .expect(400)
        .expect((res) => {
          expect(res.body.message).toBe('Unsafe code detected');
        });
    });

    it('/safe-eval should reject code with semicolons', () => {
      return request(app.getHttpServer())
        .post('/safe-eval')
        .send({ code: '2+2; alert("hack")' })
        .expect(400)
        .expect((res) => {
          expect(res.body.message).toBe('Unsafe code detected');
        });
    });
  });

  afterEach(async () => {
    await app.close();
  });
});
