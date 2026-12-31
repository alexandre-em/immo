import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import { DevOnlyGrantsGuard } from '../../../shared/http/dev-only-grants.guard';
import { DebitCreditsUseCase } from '../application/debit-credits.use-case';
import { GetBalanceUseCase } from '../application/get-balance.use-case';
import { GrantCreditsUseCase } from '../application/grant-credits.use-case';
import { RecordAdRewardUseCase } from '../application/record-ad-reward.use-case';
import { UserId } from '../../../shared/http/user-id.decorator';
import { DebitCreditsDto } from './dto/debit-credits.dto';
import { GrantCreditsDto } from './dto/grant-credits.dto';

@Controller('credits')
export class CreditsController {
  constructor(
    private readonly grantCredits: GrantCreditsUseCase,
    private readonly debitCredits: DebitCreditsUseCase,
    private readonly getBalance: GetBalanceUseCase,
    private readonly recordAdReward: RecordAdRewardUseCase,
  ) {}

  @Get('balance')
  async balance(@UserId() userId: string) {
    const balance = await this.getBalance.execute(userId);
    return { userId, balance };
  }

  @Get('ad-reward-status')
  adRewardStatus(@UserId() userId: string) {
    return this.recordAdReward.getStatus(userId);
  }

  @Post('ad-reward-claim')
  claimAdReward(@UserId() userId: string) {
    return this.recordAdReward.claimDailyReward(userId);
  }

  @Post('grant')
  @UseGuards(DevOnlyGrantsGuard)
  async grant(@UserId() userId: string, @Body() dto: GrantCreditsDto) {
    const result = await this.grantCredits.execute({
      userId,
      amount: dto.amount,
      referenceId: dto.referenceId,
      reason: dto.reason,
    });
    if (!result.ok) throw new BadRequestException(result.error.message);
    return { userId, balance: result.value.balance };
  }

  @Post('debit')
  async debit(@UserId() userId: string, @Body() dto: DebitCreditsDto) {
    const result = await this.debitCredits.execute({
      userId,
      amount: dto.amount,
      referenceId: dto.referenceId,
    });
    if (!result.ok) {
      if (result.error.code === 'INSUFFICIENT_CREDITS') {
        throw new ConflictException(result.error.message);
      }
      throw new BadRequestException(result.error.message);
    }
    return { userId, balance: result.value.balance };
  }
}
