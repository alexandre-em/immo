import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import { DevOnlyGrantsGuard } from '../../../shared/http/dev-only-grants.guard';
import { UserId } from '../../../shared/http/user-id.decorator';
import { GetEntitlementsUseCase } from '../application/get-entitlements.use-case';
import { GrantEntitlementUseCase } from '../application/grant-entitlement.use-case';
import { GrantEntitlementDto } from './dto/grant-entitlement.dto';

@Controller('entitlements')
export class EntitlementsController {
  constructor(
    private readonly grantEntitlement: GrantEntitlementUseCase,
    private readonly getEntitlements: GetEntitlementsUseCase,
  ) {}

  @Get()
  async list(@UserId() userId: string) {
    const types = await this.getEntitlements.execute(userId);
    return { userId, types };
  }

  @Post('grant')
  @UseGuards(DevOnlyGrantsGuard)
  async grant(@UserId() userId: string, @Body() dto: GrantEntitlementDto) {
    const result = await this.grantEntitlement.execute({
      userId,
      type: dto.type,
    });
    if (!result.ok) throw new BadRequestException(result.error.message);
    return { userId, types: result.value.grantedTypes };
  }
}
