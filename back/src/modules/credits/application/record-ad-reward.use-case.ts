import { Inject, Injectable } from '@nestjs/common';
import {
  CREDITS_REPOSITORY,
  CreditsRepository,
} from '../domain/credits-repository.port';
import { GrantCreditsUseCase } from './grant-credits.use-case';

export const AD_REWARD_TARGET = 10;

export interface AdRewardStatusResult {
  userId: string;
  progressCount: number;
  targetCount: number;
  lastRewardDate: string | null;
  canClaimToday: boolean;
  balance: number;
}

export interface ClaimAdRewardResult extends AdRewardStatusResult {
  grantedCredit: boolean;
  alreadyClaimedToday: boolean;
}

const toUtcDateKey = (now: Date): string => now.toISOString().slice(0, 10);

@Injectable()
export class RecordAdRewardUseCase {
  constructor(
    @Inject(CREDITS_REPOSITORY)
    private readonly credits: CreditsRepository,
    private readonly grantCredits: GrantCreditsUseCase,
  ) {}

  async getStatus(
    userId: string,
    now: Date = new Date(),
  ): Promise<AdRewardStatusResult> {
    const today = toUtcDateKey(now);
    const [progress, balance] = await Promise.all([
      this.credits.getAdRewardProgress(userId),
      this.credits.getBalance(userId),
    ]);
    return {
      userId,
      progressCount: progress.progressCount,
      targetCount: AD_REWARD_TARGET,
      lastRewardDate: progress.lastRewardDate,
      canClaimToday: progress.lastRewardDate !== today,
      balance: balance.amount,
    };
  }

  async claimDailyReward(
    userId: string,
    now: Date = new Date(),
  ): Promise<ClaimAdRewardResult> {
    const today = toUtcDateKey(now);
    return this.credits.withTransaction(async () => {
      const progress = await this.credits.getAdRewardProgress(userId);
      if (progress.lastRewardDate === today) {
        const balance = await this.credits.getBalance(userId);
        return {
          userId,
          progressCount: progress.progressCount,
          targetCount: AD_REWARD_TARGET,
          lastRewardDate: progress.lastRewardDate,
          canClaimToday: false,
          grantedCredit: false,
          alreadyClaimedToday: true,
          balance: balance.amount,
        };
      }

      const nextCount = progress.progressCount + 1;
      const reachedTarget = nextCount >= AD_REWARD_TARGET;
      const savedCount = reachedTarget ? 0 : nextCount;

      await this.credits.saveAdRewardProgress({
        userId,
        progressCount: savedCount,
        lastRewardDate: today,
      });

      let balanceAmount: number;
      if (reachedTarget) {
        const granted = await this.grantCredits.execute({
          userId,
          amount: 1,
          reason: 'ad_reward',
          referenceId: `ad_reward_cycle:${userId}:${today}`,
        });
        if (!granted.ok) {
          throw granted.error;
        }
        balanceAmount = granted.value.balance;
      } else {
        balanceAmount = (await this.credits.getBalance(userId)).amount;
      }

      return {
        userId,
        progressCount: savedCount,
        targetCount: AD_REWARD_TARGET,
        lastRewardDate: today,
        canClaimToday: false,
        grantedCredit: reachedTarget,
        alreadyClaimedToday: false,
        balance: balanceAmount,
      };
    });
  }
}
