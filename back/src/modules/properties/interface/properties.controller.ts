import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  NotFoundException,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserId } from '../../../shared/http/user-id.decorator';
import { AddPropertyTagUseCase } from '../application/add-property-tag.use-case';
import { CreatePropertyUseCase } from '../application/create-property.use-case';
import { DeletePropertyUseCase } from '../application/delete-property.use-case';
import { GetPropertyUseCase } from '../application/get-property.use-case';
import { ListPropertiesUseCase } from '../application/list-properties.use-case';
import { RemovePropertyTagUseCase } from '../application/remove-property-tag.use-case';
import { SoftDeletePropertyUseCase } from '../application/soft-delete-property.use-case';
import { UpdatePropertyUseCase } from '../application/update-property.use-case';
import { UploadPropertyDocumentUseCase } from '../application/upload-property-document.use-case';
import { UploadPropertyPhotoUseCase } from '../application/upload-property-photo.use-case';
import {
  InvalidPropertyFieldError,
  PropertyNotFoundError,
  PropertyOwnershipError,
} from '../domain/properties.errors';
import { AddTagDto } from './dto/add-tag.dto';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { assertValidFileMagicBytes } from './file-magic-bytes';
import {
  DOCUMENT_MIME_TYPES,
  IMAGE_MIME_TYPES,
  documentUploadOptions,
  photoUploadOptions,
} from './property-file-upload.options';
import { PropertyResponseMapper } from './property-response.mapper';

function throwFor(
  error:
    PropertyNotFoundError | PropertyOwnershipError | InvalidPropertyFieldError,
): never {
  if (error.code === 'PROPERTY_NOT_FOUND') {
    throw new NotFoundException(error.message);
  }
  if (error.code === 'PROPERTY_NOT_OWNED') {
    throw new ForbiddenException(error.message);
  }
  throw new BadRequestException(error.message);
}

@Controller('properties')
export class PropertiesController {
  private readonly logger = new Logger(PropertiesController.name);

  constructor(
    private readonly createProperty: CreatePropertyUseCase,
    private readonly getProperty: GetPropertyUseCase,
    private readonly listProperties: ListPropertiesUseCase,
    private readonly uploadDocument: UploadPropertyDocumentUseCase,
    private readonly uploadPhoto: UploadPropertyPhotoUseCase,
    private readonly deleteProperty: DeletePropertyUseCase,
    private readonly softDeleteProperty: SoftDeletePropertyUseCase,
    private readonly updateProperty: UpdatePropertyUseCase,
    private readonly addTag: AddPropertyTagUseCase,
    private readonly removeTag: RemovePropertyTagUseCase,
    private readonly responseMapper: PropertyResponseMapper,
  ) {}

  @Post()
  async create(@UserId() userId: string, @Body() dto: CreatePropertyDto) {
    const result = await this.createProperty.execute({ userId, ...dto });
    if (!result.ok) throw new BadRequestException(result.error.message);
    return this.responseMapper.toResponse(result.value.property);
  }

  @Get()
  async list(@UserId() userId: string) {
    const result = await this.listProperties.execute({ userId });
    return Promise.all(
      result.value.properties.map((property) =>
        this.responseMapper.toResponse(property),
      ),
    );
  }

  @Get(':id')
  async get(@UserId() userId: string, @Param('id') propertyId: string) {
    const result = await this.getProperty.execute({ userId, propertyId });
    if (!result.ok) throwFor(result.error);
    return this.responseMapper.toResponse(result.value.property);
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
    const verifiedMime = assertValidFileMagicBytes(
      file.buffer,
      file.mimetype,
      DOCUMENT_MIME_TYPES,
    );

    const result = await this.uploadDocument.execute({
      userId,
      propertyId,
      category: dto.category,
      label: dto.label,
      file: { buffer: file.buffer, mimetype: verifiedMime },
    });
    if (!result.ok) throwFor(result.error);
    return this.responseMapper.toResponse(result.value.property);
  }

  @Post(':id/photos')
  @UseInterceptors(FileInterceptor('file', photoUploadOptions))
  async uploadPhotoFile(
    @UserId() userId: string,
    @Param('id') propertyId: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('file is required');
    const verifiedMime = assertValidFileMagicBytes(
      file.buffer,
      file.mimetype,
      IMAGE_MIME_TYPES,
    );

    const result = await this.uploadPhoto.execute({
      userId,
      propertyId,
      file: { buffer: file.buffer, mimetype: verifiedMime },
    });
    if (!result.ok) throwFor(result.error);
    return this.responseMapper.toResponse(result.value.property);
  }

  @Patch(':id')
  async update(
    @UserId() userId: string,
    @Param('id') propertyId: string,
    @Body() dto: UpdatePropertyDto,
  ) {
    const result = await this.updateProperty.execute({
      userId,
      propertyId,
      ...dto,
    });
    if (!result.ok) throwFor(result.error);
    return this.responseMapper.toResponse(result.value.property);
  }

  @Post(':id/tags')
  async addTagToProperty(
    @UserId() userId: string,
    @Param('id') propertyId: string,
    @Body() dto: AddTagDto,
  ) {
    const result = await this.addTag.execute({
      userId,
      propertyId,
      label: dto.label,
      sentiment: dto.sentiment,
    });
    if (!result.ok) throwFor(result.error);
    return this.responseMapper.toResponse(result.value.property);
  }

  @Delete(':id/tags/:tagId')
  async removeTagFromProperty(
    @UserId() userId: string,
    @Param('id') propertyId: string,
    @Param('tagId') tagId: string,
  ) {
    const result = await this.removeTag.execute({
      userId,
      propertyId,
      tagId,
    });
    if (!result.ok) throwFor(result.error);
    return this.responseMapper.toResponse(result.value.property);
  }

  @Post(':id/soft-delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  async softDelete(@UserId() userId: string, @Param('id') propertyId: string) {
    const result = await this.softDeleteProperty.execute({
      userId,
      propertyId,
    });
    if (!result.ok) throwFor(result.error);
  }

  /** Permanent erasure (files + row) — see DeletePropertyUseCase. For the
   * normal "remove from my list" action, use POST :id/soft-delete instead. */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@UserId() userId: string, @Param('id') propertyId: string) {
    const result = await this.deleteProperty.execute({ userId, propertyId });
    if (!result.ok) throwFor(result.error);

    if (result.value.failedFileDeletions.length > 0) {
      this.logger.warn(
        `Property ${propertyId} deleted, but ${result.value.failedFileDeletions.length} file(s) could not be removed from storage: ${result.value.failedFileDeletions.join(', ')}`,
      );
    }
  }
}
