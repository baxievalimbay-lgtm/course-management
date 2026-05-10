import { IsString } from 'class-validator';

export class SubmitResultDto {
  @IsString()
  assignmentId: string;
}
