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

  async findByUserId(userId: string): Promise<Property[]> {
    const docs = await this.propertyModel
      .find({ userId, deletedAt: { $exists: false } })
      .sort({ manualRank: 1, createdAt: -1 });
    return docs.map(toDomain);
  }

  async findById(id: string): Promise<Property | null> {
    const doc = await this.propertyModel.findOne({
      _id: id,
      deletedAt: { $exists: false },
    });
    return doc ? toDomain(doc) : null;
  }

  async findByIdIncludingDeleted(id: string): Promise<Property | null> {
    const doc = await this.propertyModel.findById(id);
    return doc ? toDomain(doc) : null;
  }

  async save(property: Property): Promise<void> {
    await this.propertyModel.findByIdAndUpdate(
      property.id,
      {
        userId: property.userId,
        address: property.address,
        postalCode: property.postalCode,
        city: property.city,
        latitude: property.latitude,
        longitude: property.longitude,
        kind: property.kind,
        transaction: property.transaction,
        price: property.price,
        surface: property.surface,
        rooms: property.rooms,
        floor: property.floor,
        chargesMonthly: property.chargesMonthly,
        dpe: property.dpe,
        contact: property.contact,
        listingUrl: property.listingUrl,
        status: property.status,
        manualRank: property.manualRank,
        documents: property.documents,
        amenities: property.amenities,
        photos: property.photos,
        notes: property.notes,
        tags: property.tags,
        createdAt: property.createdAt,
        deletedAt: property.deletedAt,
      },
      { upsert: true },
    );
  }

  async deleteById(id: string): Promise<void> {
    await this.propertyModel.findByIdAndDelete(id);
  }
}

function toDomain(doc: PropertyDocument): Property {
  return Property.restore({
    id: doc._id,
    userId: doc.userId,
    address: doc.address,
    postalCode: doc.postalCode,
    city: doc.city,
    latitude: doc.latitude,
    longitude: doc.longitude,
    kind: doc.kind,
    transaction: doc.transaction,
    price: doc.price,
    surface: doc.surface,
    rooms: doc.rooms,
    floor: doc.floor,
    chargesMonthly: doc.chargesMonthly,
    dpe: doc.dpe,
    contact: doc.contact,
    listingUrl: doc.listingUrl,
    status: doc.status,
    manualRank: doc.manualRank,
    // Mongoose subdocuments aren't plain objects (they carry their own methods/
    // getters) — map explicitly so the domain layer only ever sees plain data.
    documents: doc.documents.map((d) => ({
      id: d.id,
      category: d.category,
      label: d.label,
      status: d.status,
      fileKey: d.fileKey,
      fileUrl: d.fileUrl,
    })),
    amenities: doc.amenities.map((a) => ({
      type: a.type,
      label: a.label,
      walkMinutes: a.walkMinutes,
    })),
    photos: [...doc.photos],
    notes: doc.notes,
    tags: doc.tags.map((t) => ({
      id: t.id,
      label: t.label,
      sentiment: t.sentiment,
    })),
    createdAt: doc.createdAt,
    deletedAt: doc.deletedAt,
  });
}
