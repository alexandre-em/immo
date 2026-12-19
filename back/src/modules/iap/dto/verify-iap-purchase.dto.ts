import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class VerifyIapPurchaseDto {
  @IsIn(['ios', 'android'])
  platform!: 'ios' | 'android';

  @IsString()
  @IsNotEmpty()
  productId!: string;

  @IsString()
  @IsNotEmpty()
  transactionId!: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  purchaseToken?: string;
}
