import { IsIn, IsInt, IsOptional, IsPositive, IsString } from 'class-validator';

export class GrantCreditsDto {
  @IsInt()
  @IsPositive()
  amount!: number;

  @IsOptional()
  @IsString()
  referenceId?: string;

  @IsOptional()
  @IsIn(['grant', 'purchase', 'ad_reward'])
  reason?: 'grant' | 'purchase' | 'ad_reward';
}
