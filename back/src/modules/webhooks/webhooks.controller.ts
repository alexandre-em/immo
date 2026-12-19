import { Controller, Get, Query, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AdmobSsvService } from './admob-ssv.service';

@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly admobSsv: AdmobSsvService) {}

  @Get('admob-ssv')
  handleAdmobSsv(
    @Req() req: Request,
    @Query('user_id') userId?: string,
    @Query('transaction_id') transactionId?: string,
    @Query('reward_amount') rewardAmount?: string,
    @Query('signature') signature?: string,
    @Query('key_id') keyId?: string,
  ) {
    const queryIndex = req.originalUrl.indexOf('?');
    const rawQueryString =
      queryIndex >= 0 ? req.originalUrl.slice(queryIndex + 1) : '';
    return this.admobSsv.verifyAndGrant({
      userId,
      transactionId,
      rewardAmount,
      signature,
      keyId,
      rawQueryString,
    });
  }
}
