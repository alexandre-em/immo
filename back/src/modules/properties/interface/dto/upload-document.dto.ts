import { IsIn, IsString, MinLength } from 'class-validator';

const DOCUMENT_CATEGORIES = ['condo', 'tax', 'energy'] as const;

export class UploadDocumentDto {
  @IsIn(DOCUMENT_CATEGORIES)
  category!: (typeof DOCUMENT_CATEGORIES)[number];

  @IsString()
  @MinLength(1)
  label!: string;
}
