import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CreatePropertyUseCase } from './application/create-property.use-case';
import { PROPERTIES_REPOSITORY } from './domain/properties-repository.port';
import {
  PROPERTY_MODEL,
  PropertySchema,
} from './infrastructure/properties.schemas';
import { MongoPropertiesRepository } from './infrastructure/mongo-properties.repository';
import { PropertiesController } from './interface/properties.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PROPERTY_MODEL, schema: PropertySchema },
    ]),
  ],
  controllers: [PropertiesController],
  providers: [
    { provide: PROPERTIES_REPOSITORY, useClass: MongoPropertiesRepository },
    CreatePropertyUseCase,
  ],
})
export class PropertiesModule {}
