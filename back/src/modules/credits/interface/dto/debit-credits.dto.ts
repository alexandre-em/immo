import { IsInt, IsOptional, IsPositive, IsString } from 'class-validator';

export class DebitCreditsDto {
  @IsInt()
  @IsPositive()
  amount!: number;

  @IsOptional()
  @IsString()
  referenceId?: string;
}
