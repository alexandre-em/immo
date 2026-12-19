import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StorageModule } from '../../shared/storage/storage.module';
import { AddPropertyTagUseCase } from './application/add-property-tag.use-case';
import { CreatePropertyUseCase } from './application/create-property.use-case';
import { DeletePropertyUseCase } from './application/delete-property.use-case';
import { GetPropertyUseCase } from './application/get-property.use-case';
import { ListPropertiesUseCase } from './application/list-properties.use-case';
import { RemovePropertyTagUseCase } from './application/remove-property-tag.use-case';
import { SoftDeletePropertyUseCase } from './application/soft-delete-property.use-case';
import { UpdatePropertyUseCase } from './application/update-property.use-case';
import { UploadPropertyDocumentUseCase } from './application/upload-property-document.use-case';
import { UploadPropertyPhotoUseCase } from './application/upload-property-photo.use-case';
import { PROPERTIES_REPOSITORY } from './domain/properties-repository.port';
import {
  PROPERTY_MODEL,
  PropertySchema,
} from './infrastructure/properties.schemas';
import { MongoPropertiesRepository } from './infrastructure/mongo-properties.repository';
import { PropertiesController } from './interface/properties.controller';
import { PropertyResponseMapper } from './interface/property-response.mapper';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PROPERTY_MODEL, schema: PropertySchema },
    ]),
    StorageModule,
  ],
  controllers: [PropertiesController],
  providers: [
    { provide: PROPERTIES_REPOSITORY, useClass: MongoPropertiesRepository },
    CreatePropertyUseCase,
    GetPropertyUseCase,
    ListPropertiesUseCase,
    UploadPropertyDocumentUseCase,
    UploadPropertyPhotoUseCase,
    DeletePropertyUseCase,
    SoftDeletePropertyUseCase,
    UpdatePropertyUseCase,
    AddPropertyTagUseCase,
    RemovePropertyTagUseCase,
    PropertyResponseMapper,
  ],
  exports: [PROPERTIES_REPOSITORY],
})
export class PropertiesModule {}
