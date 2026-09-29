import { Inject, Injectable } from '@nestjs/common';
import {
  CREDITS_REPOSITORY,
  CreditsRepository,
} from '../domain/credits-repository.port';

@Injectable()
export class GetBalanceUseCase {
  constructor(
    @Inject(CREDITS_REPOSITORY) private readonly repository: CreditsRepository,
  ) {}

  async execute(userId: string): Promise<number> {
    const balance = await this.repository.getBalance(userId);
    return balance.amount;
  }
}
