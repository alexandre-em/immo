import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  NotFoundException,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserId } from '../../../shared/http/user-id.decorator';
import { CreatePropertyUseCase } from '../application/create-property.use-case';
import { UploadPropertyDocumentUseCase } from '../application/upload-property-document.use-case';
import { UploadPropertyPhotoUseCase } from '../application/upload-property-photo.use-case';
import { Property } from '../domain/property.entity';
import {
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UploadDocumentDto } from './dto/upload-document.dto';
import {
  documentUploadOptions,
  photoUploadOptions,
} from './property-file-upload.options';

function throwFor(
  error: PropertyNotFoundError | PropertyOwnershipError,
): never {
  if (error.code === 'PROPERTY_NOT_FOUND') {
    throw new NotFoundException(error.message);
  }
  throw new ForbiddenException(error.message);
}

function toResponse(property: Property) {
  return {
    id: property.id,
    userId: property.userId,
    address: property.address,
    kind: property.kind,
    transaction: property.transaction,
    price: property.price,
    surface: property.surface,
    rooms: property.rooms,
    floor: property.floor,
    chargesMonthly: property.chargesMonthly,
    dpe: property.dpe,
    contact: property.contact,
    status: property.status,
    manualRank: property.manualRank,
    documents: property.documents,
    amenities: property.amenities,
    photos: property.photos,
    notes: property.notes,
    tags: property.tags,
    createdAt: property.createdAt.toISOString(),
  };
}

@Controller('properties')
export class PropertiesController {
  constructor(
    private readonly createProperty: CreatePropertyUseCase,
    private readonly uploadDocument: UploadPropertyDocumentUseCase,
    private readonly uploadPhoto: UploadPropertyPhotoUseCase,
  ) {}

  @Post()
  async create(@UserId() userId: string, @Body() dto: CreatePropertyDto) {
    const result = await this.createProperty.execute({ userId, ...dto });
    if (!result.ok) throw new BadRequestException(result.error.message);
    return toResponse(result.value.property);
  }

  @Post(':id/documents')
  @UseInterceptors(FileInterceptor('file', documentUploadOptions))
  async uploadDocumentFile(
    @UserId() userId: string,
    @Param('id') propertyId: string,
    @Body() dto: UploadDocumentDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('file is required');

    const result = await this.uploadDocument.execute({
      userId,
      propertyId,
      category: dto.category,
      label: dto.label,
      file: { buffer: file.buffer, mimetype: file.mimetype },
    });
    if (!result.ok) throwFor(result.error);
    return toResponse(result.value.property);
  }

  @Post(':id/photos')
  @UseInterceptors(FileInterceptor('file', photoUploadOptions))
  async uploadPhotoFile(
    @UserId() userId: string,
    @Param('id') propertyId: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('file is required');

    const result = await this.uploadPhoto.execute({
      userId,
      propertyId,
      file: { buffer: file.buffer, mimetype: file.mimetype },
    });
    if (!result.ok) throwFor(result.error);
    return toResponse(result.value.property);
  }
}
