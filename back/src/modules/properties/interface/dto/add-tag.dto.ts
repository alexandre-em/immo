import { IsIn, IsString, MinLength } from 'class-validator';

const TAG_SENTIMENTS = ['positive', 'negative'] as const;

export class AddTagDto {
  @IsString()
  @MinLength(1)
  label!: string;

  @IsIn(TAG_SENTIMENTS)
  sentiment!: (typeof TAG_SENTIMENTS)[number];
}
