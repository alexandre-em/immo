import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { UserId } from '../../../shared/http/user-id.decorator';
import { CreatePropertyUseCase } from '../application/create-property.use-case';
import { Property } from '../domain/property.entity';
import { CreatePropertyDto } from './dto/create-property.dto';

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
  constructor(private readonly createProperty: CreatePropertyUseCase) {}

  @Post()
  async create(@UserId() userId: string, @Body() dto: CreatePropertyDto) {
    const result = await this.createProperty.execute({ userId, ...dto });
    if (!result.ok) throw new BadRequestException(result.error.message);
    return toResponse(result.value.property);
  }
}
