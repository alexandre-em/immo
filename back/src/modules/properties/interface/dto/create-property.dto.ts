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
const DPE_GRADES = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;

export class CreatePropertyDto {
  @IsString()
  @MinLength(1)
  address!: string;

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

  @IsIn(PROPERTY_KINDS)
  kind!: (typeof PROPERTY_KINDS)[number];

  @IsIn(TRANSACTION_TYPES)
  transaction!: (typeof TRANSACTION_TYPES)[number];

  @IsNumber()
  @IsPositive()
  price!: number;

  @IsNumber()
  @IsPositive()
  surface!: number;

  @IsInt()
  @IsPositive()
  rooms!: number;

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
}
