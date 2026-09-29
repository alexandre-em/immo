import { IsIn } from 'class-validator';
import {
  ENTITLEMENT_TYPES,
  EntitlementType,
} from '../../domain/entitlement.entity';

export class GrantEntitlementDto {
  @IsIn(ENTITLEMENT_TYPES)
  type!: EntitlementType;
}
