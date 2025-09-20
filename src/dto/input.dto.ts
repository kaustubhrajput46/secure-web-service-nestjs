import { IsOptional, IsString } from 'class-validator';

export class InputDto {
  @IsOptional()
  @IsString()
  query?: string;

  @IsOptional()
  @IsString()
  code?: string; // for eval example
}
