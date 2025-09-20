import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Query,
  HttpCode,
  Res,
} from '@nestjs/common';
import { AppService } from './app.service';
import { InputDto } from './dto/input.dto';
import type { Response } from 'express';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHtml(): string {
    return this.appService.getHello();
  }

  // 1. JavaScript code injection (XSS) vulnerability
  // Vulnerable endpoint: directly injects user input into HTML
  @Get('unsafe-xss')
  unsafeXss(@Query('query') query: string): string {
    return `<div>${query}</div>`; // vulnerable to XSS
  }

  // 1. Mitigation: HTML-escape user input to prevent XSS
  @Get('safe-xss')
  safeXss(@Query('query') query: string) {
    // Use explicit HTML-escaping so tests can assert escaped output (e.g., &lt;script&gt;)
    const escapeHtml = (str = ''): string =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const clean: string = escapeHtml(query || '');
    return `<div>${clean}</div>`;
  }

  // 2. Dynamic code evaluation vulnerability
  // Vulnerable endpoint: uses eval on user input
  @Post('unsafe-eval')
  @HttpCode(200)
  unsafeEval(@Body() body: InputDto, @Res() res: Response) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const result = eval(body.code); // vulnerable to code injection
      return res.status(200).json(result);
    } catch {
      throw new BadRequestException('Invalid code');
    }
  }

  // 2. Mitigation: Only allow safe arithmetic expressions, no eval
  @Post('safe-eval')
  @HttpCode(200)
  safeEval(@Body() body: InputDto, @Res() res: Response) {
    try {
      // Only allow numbers, spaces, and arithmetic operators
      if (/^[0-9+\-*/ ().]+$/.test(body.code)) {
        // Evaluate using Function constructor in strict mode
        // This is still not 100% safe in general, but with strict regex, it's acceptable for arithmetic
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-implied-eval, @typescript-eslint/no-unsafe-call
        const result = Function('"use strict"; return (' + body.code + ')')();
        return res.status(200).json(result);
      } else {
        throw new BadRequestException('Unsafe code detected');
      }
    } catch {
      throw new BadRequestException('Invalid code');
    }
  }
}
