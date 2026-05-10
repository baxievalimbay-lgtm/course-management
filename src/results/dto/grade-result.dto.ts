import { IsInt, IsOptional, IsString, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class GradeResultDto {
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1000)
  score: number;

  @IsOptional()
  @IsString()
  feedback?: string;
}
