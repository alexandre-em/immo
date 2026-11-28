import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUrl,
  Max,
  Min,
  MinLength,
} from 'class-validator';

const PROPERTY_KINDS = ['apartment', 'house'] as const;
const TRANSACTION_TYPES = ['buy', 'rent'] as const;
const PROPERTY_STATUSES = [
  'to_visit',
  'visited',
  'negotiating',
  'abandoned',
] as const;
const DPE_GRADES = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;

/**
 * PATCH semantics — every field is optional, and an absent key leaves that
 * field unchanged (see Property.update). documents/photos/tags/manualRank
 * have their own dedicated endpoints, not this one.
 */
export class UpdatePropertyDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  address?: string;

  @IsOptional()
  @IsString()
  postalCode?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;

  @IsOptional()
  @IsIn(PROPERTY_KINDS)
  kind?: (typeof PROPERTY_KINDS)[number];

  @IsOptional()
  @IsIn(TRANSACTION_TYPES)
  transaction?: (typeof TRANSACTION_TYPES)[number];

  @IsOptional()
  @IsNumber()
  @IsPositive()
  price?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  surface?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  rooms?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  floor?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  chargesMonthly?: number;

  @IsOptional()
  @IsIn(DPE_GRADES)
  dpe?: (typeof DPE_GRADES)[number];

  @IsOptional()
  @IsString()
  contact?: string;

  @IsOptional()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  listingUrl?: string;

  @IsOptional()
  @IsIn(PROPERTY_STATUSES)
  status?: (typeof PROPERTY_STATUSES)[number];

  @IsOptional()
  @IsString()
  notes?: string;
}
