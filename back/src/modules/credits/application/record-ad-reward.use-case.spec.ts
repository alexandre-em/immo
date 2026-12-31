import { FakeCreditsRepository } from './fake-credits.repository';
import { GrantCreditsUseCase } from './grant-credits.use-case';
import { RecordAdRewardUseCase } from './record-ad-reward.use-case';

describe('RecordAdRewardUseCase', () => {
  it('limits claims to 1 per UTC day and grants 1 credit on the 10th claim', async () => {
    const repo = new FakeCreditsRepository();
    const grantCredits = new GrantCreditsUseCase(repo);
    const useCase = new RecordAdRewardUseCase(repo, grantCredits);

    const day1 = new Date('2026-12-01T10:00:00.000Z');
    const first = await useCase.claimDailyReward('u1', day1);
    expect(first).toMatchObject({
      progressCount: 1,
      targetCount: 10,
      canClaimToday: false,
      grantedCredit: false,
      alreadyClaimedToday: false,
      balance: 0,
    });

    const duplicate = await useCase.claimDailyReward('u1', day1);
    expect(duplicate).toMatchObject({
      progressCount: 1,
      alreadyClaimedToday: true,
      grantedCredit: false,
      balance: 0,
    });

    for (let day = 2; day <= 9; day++) {
      const res = await useCase.claimDailyReward(
        'u1',
        new Date(`2026-12-0${day}T10:00:00.000Z`),
      );
      expect(res.progressCount).toBe(day);
      expect(res.grantedCredit).toBe(false);
    }

    const tenth = await useCase.claimDailyReward(
      'u1',
      new Date('2026-12-10T10:00:00.000Z'),
    );
    expect(tenth).toMatchObject({
      progressCount: 0,
      targetCount: 10,
      canClaimToday: false,
      grantedCredit: true,
      alreadyClaimedToday: false,
      balance: 1,
    });
  });
});
