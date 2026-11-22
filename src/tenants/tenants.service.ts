import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { Tenant } from '../entities/tenant.entity.js';
import { Rental, RentalStatus } from '../entities/rental.entity.js';
import { CreateTenantDto } from './dto/create-tenant.dto.js';
import { UpdateTenantDto } from './dto/update-tenant.dto.js';
import { QueryTenantsDto } from './dto/query-tenants.dto.js';

export interface PaginatedTenants {
  data: Tenant[];
  page: number;
  limit: number;
  total: number;
}

/**
 * TenantsService — handles business logic and persistence for the Tenants module.
 *
 * Enforces:
 * - Tenant is a business record (no login authentication).
 * - full_name is required and non-empty.
 * - Optional email and phone fields are validated when provided.
 * - Deletion is blocked if active rentals exist.
 */
@Injectable()
export class TenantsService {
  constructor(
    @InjectRepository(Tenant)
    private readonly tenantsRepository: Repository<Tenant>,
    @InjectRepository(Rental)
    private readonly rentalsRepository: Repository<Rental>,
  ) {}

  /**
   * Create a new tenant record.
   */
  async create(createTenantDto: CreateTenantDto): Promise<Tenant> {
    if (!createTenantDto.full_name || createTenantDto.full_name.trim() === '') {
      throw new BadRequestException('full_name is required and cannot be empty');
    }

    const tenant = this.tenantsRepository.create({
      full_name: createTenantDto.full_name.trim(),
      email: createTenantDto.email ?? null,
      phone: createTenantDto.phone ?? null,
      remarks: createTenantDto.remarks ?? null,
    });

    return this.tenantsRepository.save(tenant);
  }

  /**
   * List all tenants with pagination.
   */
  async findAll(query: QueryTenantsDto): Promise<PaginatedTenants> {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(query.limit) || 20));
    const skip = (page - 1) * limit;

    const [data, total] = await this.tenantsRepository.findAndCount({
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
   * Retrieve a single tenant by numeric ID.
   */
  async findOne(id: number): Promise<Tenant> {
    const tenant = await this.tenantsRepository.findOne({
      where: { id },
    });

    if (!tenant) {
      throw new NotFoundException(`Tenant with ID ${id} not found`);
    }

    return tenant;
  }

  /**
   * Partially update an existing tenant.
   */
  async update(
    id: number,
    updateTenantDto: UpdateTenantDto,
  ): Promise<Tenant> {
    const tenant = await this.findOne(id);

    if (
      updateTenantDto.full_name !== undefined &&
      updateTenantDto.full_name.trim() === ''
    ) {
      throw new BadRequestException('full_name cannot be empty');
    }

    if (updateTenantDto.full_name !== undefined) {
      tenant.full_name = updateTenantDto.full_name.trim();
    }
    if (updateTenantDto.email !== undefined) {
      tenant.email = updateTenantDto.email;
    }
    if (updateTenantDto.phone !== undefined) {
      tenant.phone = updateTenantDto.phone;
    }
    if (updateTenantDto.remarks !== undefined) {
      tenant.remarks = updateTenantDto.remarks;
    }

    return this.tenantsRepository.save(tenant);
  }

  /**
   * Delete a tenant business record.
   * Prevents deletion while an active rental references the tenant.
   */
  async remove(id: number): Promise<void> {
    const tenant = await this.findOne(id);

    const activeRental = await this.rentalsRepository.findOne({
      where: { tenant_id: id, status: RentalStatus.ACTIVE },
    });

    if (activeRental) {
      throw new ConflictException(
        `Cannot delete tenant '${tenant.full_name}' with active rental ID ${activeRental.id}`,
      );
    }

    await this.tenantsRepository.remove(tenant);
  }

  /**
   * List all rentals for a specific tenant.
   * Verifies tenant existence and returns rentals list from database.
   */
  async findRentals(
    id: number,
    status?: string,
  ): Promise<{ data: Rental[] }> {
    await this.findOne(id);

    const where: FindOptionsWhere<Rental> = { tenant_id: id };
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
   * List only active rentals for a specific tenant.
   * Verifies tenant existence and returns active rentals list from database.
   */
  async findActiveRentals(id: number): Promise<{ data: Rental[] }> {
    await this.findOne(id);

    const data = await this.rentalsRepository.find({
      where: { tenant_id: id, status: RentalStatus.ACTIVE },
      order: { id: 'DESC' },
    });

    return { data };
  }
}
