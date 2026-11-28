import { Inject, Injectable } from '@nestjs/common';
import {
  FILE_STORAGE,
  FileStoragePort,
} from '../../../shared/storage/file-storage.port';
import { Property } from '../domain/property.entity';

/**
 * The only place a property's stored file keys turn into usable URLs. Every
 * controller response goes through this — never hand `documents[].fileKey` or
 * a raw `photos[]` entry straight to a client.
 */
@Injectable()
export class PropertyResponseMapper {
  constructor(
    @Inject(FILE_STORAGE)
    private readonly storage: FileStoragePort,
  ) {}

  async toResponse(property: Property) {
    const [documents, photos] = await Promise.all([
      Promise.all(
        property.documents.map(async (document) => ({
          id: document.id,
          category: document.category,
          label: document.label,
          status: document.status,
          fileUrl: document.fileKey
            ? await this.storage.getUrl(document.fileKey)
            : undefined,
        })),
      ),
      Promise.all(property.photos.map((key) => this.storage.getUrl(key))),
    ]);

    return {
      id: property.id,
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
      documents,
      amenities: property.amenities,
      photos,
      notes: property.notes,
      tags: property.tags,
      createdAt: property.createdAt.toISOString(),
    };
  }
}
