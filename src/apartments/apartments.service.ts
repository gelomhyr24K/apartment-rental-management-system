import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { Apartment, ApartmentStatus } from '../entities/apartment.entity.js';
import { Rental, RentalStatus } from '../entities/rental.entity.js';
import { CreateApartmentDto } from './dto/create-apartment.dto.js';
import { UpdateApartmentDto } from './dto/update-apartment.dto.js';
import { QueryApartmentsDto } from './dto/query-apartments.dto.js';

export interface PaginatedApartments {
  data: Apartment[];
  page: number;
  limit: number;
  total: number;
}

/**
 * ApartmentsService — handles business logic and persistence for the Apartments module.
 *
 * Enforces:
 * - Approved statuses: Available, Occupied, Maintenance
 * - Unique unit_number constraint (throws 409 Conflict)
 * - Positive monthly_rent and non-negative bedrooms/bathrooms (throws 400 Bad Request)
 * - Safe deletion check (blocks delete if active rental exists)
 */
@Injectable()
export class ApartmentsService {
  constructor(
    @InjectRepository(Apartment)
    private readonly apartmentsRepository: Repository<Apartment>,
    @InjectRepository(Rental)
    private readonly rentalsRepository: Repository<Rental>,
  ) {}

  /**
   * Create a new apartment unit.
   */
  async create(createApartmentDto: CreateApartmentDto): Promise<Apartment> {
    // Validate business rules
    this.validateNumericFields(createApartmentDto);

    // Check unique unit_number
    const existing = await this.apartmentsRepository.findOne({
      where: { unit_number: createApartmentDto.unit_number },
    });

    if (existing) {
      throw new ConflictException(
        `Apartment with unit number '${createApartmentDto.unit_number}' already exists`,
      );
    }

    const apartment = this.apartmentsRepository.create({
      unit_number: createApartmentDto.unit_number,
      type: createApartmentDto.type,
      monthly_rent: createApartmentDto.monthly_rent,
      bedrooms: createApartmentDto.bedrooms,
      bathrooms: createApartmentDto.bathrooms,
      status: createApartmentDto.status ?? ApartmentStatus.AVAILABLE,
      description: createApartmentDto.description,
    });

    return this.apartmentsRepository.save(apartment);
  }

  /**
   * List all apartments with optional pagination and status filtering.
   */
  async findAll(query: QueryApartmentsDto): Promise<PaginatedApartments> {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(query.limit) || 20));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.status) {
      where.status = query.status;
    }

    const [data, total] = await this.apartmentsRepository.findAndCount({
      where,
      skip,
      take: limit,
      order: { id: 'ASC' },
    });

    return {
      data,
      page,
      limit,
      total,
    };
  }

  /**
   * Retrieve an apartment by ID.
   */
  async findOne(id: number): Promise<Apartment> {
    const apartment = await this.apartmentsRepository.findOne({
      where: { id },
    });

    if (!apartment) {
      throw new NotFoundException(`Apartment with ID ${id} not found`);
    }

    return apartment;
  }

  /**
   * Partially update an apartment.
   */
  async update(
    id: number,
    updateApartmentDto: UpdateApartmentDto,
  ): Promise<Apartment> {
    const apartment = await this.findOne(id);

    // Validate numeric fields if provided
    this.validateNumericFields(updateApartmentDto);

    // If unit_number is being changed, ensure uniqueness
    if (
      updateApartmentDto.unit_number &&
      updateApartmentDto.unit_number !== apartment.unit_number
    ) {
      const duplicate = await this.apartmentsRepository.findOne({
        where: { unit_number: updateApartmentDto.unit_number },
      });

      if (duplicate && duplicate.id !== id) {
        throw new ConflictException(
          `Apartment with unit number '${updateApartmentDto.unit_number}' already exists`,
        );
      }
    }

    Object.assign(apartment, updateApartmentDto);
    return this.apartmentsRepository.save(apartment);
  }

  /**
   * Delete an apartment.
   * Cannot delete apartment while an active rental references it.
   */
  async remove(id: number): Promise<void> {
    const apartment = await this.findOne(id);

    const activeRental = await this.rentalsRepository.findOne({
      where: { apartment_id: id, status: RentalStatus.ACTIVE },
    });

    if (activeRental) {
      throw new ConflictException(
        `Cannot delete apartment '${apartment.unit_number}' with active rental ID ${activeRental.id}`,
      );
    }

    await this.apartmentsRepository.remove(apartment);
  }

  /**
   * List only Available apartments.
   */
  async findAvailable(
    query: QueryApartmentsDto,
  ): Promise<PaginatedApartments> {
    return this.findAll({
      page: query.page,
      limit: query.limit,
      status: ApartmentStatus.AVAILABLE,
    });
  }

  /**
   * List rentals for an apartment.
   * Verifies apartment exists and returns rentals list from database.
   */
  async findRentals(
    id: number,
    status?: string,
  ): Promise<{ data: Rental[] }> {
    await this.findOne(id);

    const where: FindOptionsWhere<Rental> = { apartment_id: id };
    if (status) {
      where.status = status as RentalStatus;
    }

    const data = await this.rentalsRepository.find({
      where,
      order: { id: 'DESC' },
    });

    return { data };
  }

  /**
   * Helper to validate positive rent and non-negative room counts.
   */
  private validateNumericFields(
    dto: Partial<CreateApartmentDto | UpdateApartmentDto>,
  ): void {
    if (dto.monthly_rent !== undefined && dto.monthly_rent <= 0) {
      throw new BadRequestException('monthly_rent must be a positive number');
    }
    if (dto.bedrooms !== undefined && dto.bedrooms < 0) {
      throw new BadRequestException('bedrooms must be non-negative');
    }
    if (dto.bathrooms !== undefined && dto.bathrooms < 0) {
      throw new BadRequestException('bathrooms must be non-negative');
    }
  }
}
