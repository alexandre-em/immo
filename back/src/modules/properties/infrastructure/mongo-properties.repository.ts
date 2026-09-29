import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Property } from '../domain/property.entity';
import { PropertiesRepository } from '../domain/properties-repository.port';
import { PROPERTY_MODEL, PropertyDocument } from './properties.schemas';

@Injectable()
export class MongoPropertiesRepository implements PropertiesRepository {
  constructor(
    @InjectModel(PROPERTY_MODEL)
    private readonly propertyModel: Model<PropertyDocument>,
  ) {}

  async countByOwner(userId: string): Promise<number> {
    return this.propertyModel.countDocuments({ userId });
  }

  async save(property: Property): Promise<void> {
    await this.propertyModel.findByIdAndUpdate(
      property.id,
      {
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
        createdAt: property.createdAt,
      },
      { upsert: true },
    );
  }
}
