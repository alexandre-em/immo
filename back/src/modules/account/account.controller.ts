import { Controller, Delete } from '@nestjs/common';
import { UserId } from '../../shared/http/user-id.decorator';
import { DeleteAccountUseCase } from './delete-account.use-case';

@Controller('account')
export class AccountController {
  constructor(private readonly deleteAccount: DeleteAccountUseCase) {}

  @Delete()
  remove(@UserId() userId: string) {
    return this.deleteAccount.execute(userId);
  }
}
