import { Body, Controller, Post } from '@nestjs/common';
import { UserId } from '../../shared/http/user-id.decorator';
import { VerifyIapPurchaseDto } from './dto/verify-iap-purchase.dto';
import { VerifyIapPurchaseUseCase } from './verify-iap-purchase.use-case';

@Controller('iap')
export class IapController {
  constructor(private readonly verifyIapPurchase: VerifyIapPurchaseUseCase) {}

  @Post('verify')
  verify(@UserId() userId: string, @Body() dto: VerifyIapPurchaseDto) {
    return this.verifyIapPurchase.execute({
      userId,
      platform: dto.platform,
      productId: dto.productId,
      transactionId: dto.transactionId,
      purchaseToken: dto.purchaseToken,
    });
  }
}
