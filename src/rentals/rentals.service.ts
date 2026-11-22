import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, FindOptionsWhere } from 'typeorm';
import { Rental, RentalStatus } from '../entities/rental.entity.js';
import { Apartment, ApartmentStatus } from '../entities/apartment.entity.js';
import { Tenant } from '../entities/tenant.entity.js';
import { CreateRentalDto } from './dto/create-rental.dto.js';
import { UpdateRentalDto } from './dto/update-rental.dto.js';
import { EndRentalDto } from './dto/end-rental.dto.js';
import { CancelRentalDto } from './dto/cancel-rental.dto.js';
import {
  QueryRentalsDto,
  QueryActiveRentalsDto,
} from './dto/query-rentals.dto.js';

export interface PaginatedRentals {
  data: Rental[];
  page: number;
  limit: number;
  total: number;
}

@Injectable()
export class RentalsService {
  constructor(
    @InjectRepository(Rental)
    private readonly rentalsRepository: Repository<Rental>,
    @InjectRepository(Apartment)
    private readonly apartmentsRepository: Repository<Apartment>,
    @InjectRepository(Tenant)
    private readonly tenantsRepository: Repository<Tenant>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Create a new rental agreement.
   * Validates tenant/apartment existence, date order, and active lease conflicts.
   * Atomically sets apartment status to Occupied if rental is Active.
   */
  async create(createRentalDto: CreateRentalDto): Promise<Rental> {
    const status = createRentalDto.status || RentalStatus.ACTIVE;

    if (createRentalDto.monthly_rent <= 0) {
      throw new BadRequestException('monthly_rent must be a positive number');
    }

    if (
      createRentalDto.end_date &&
      createRentalDto.end_date < createRentalDto.start_date
    ) {
      throw new BadRequestException(
        'end_date cannot be earlier than start_date',
      );
    }

    return this.dataSource.transaction(async (manager) => {
      // Verify tenant exists
      const tenant = await manager.findOne(Tenant, {
        where: { id: createRentalDto.tenant_id },
      });
      if (!tenant) {
        throw new NotFoundException(
          `Tenant with ID ${createRentalDto.tenant_id} not found`,
        );
      }

      // Verify apartment exists
      const apartment = await manager.findOne(Apartment, {
        where: { id: createRentalDto.apartment_id },
      });
      if (!apartment) {
        throw new NotFoundException(
          `Apartment with ID ${createRentalDto.apartment_id} not found`,
        );
      }

      // Conflict check for active rental on same apartment
      if (status === RentalStatus.ACTIVE) {
        const existingActive = await manager.findOne(Rental, {
          where: {
            apartment_id: createRentalDto.apartment_id,
            status: RentalStatus.ACTIVE,
          },
        });

        if (existingActive) {
          throw new ConflictException(
            `Apartment with ID ${createRentalDto.apartment_id} already has an active rental (Rental ID: ${existingActive.id})`,
          );
        }

        if (apartment.status === ApartmentStatus.MAINTENANCE) {
          throw new ConflictException(
            `Apartment with ID ${createRentalDto.apartment_id} is currently under Maintenance and cannot be rented`,
          );
        }
      }

      // Create rental record
      const rental = manager.create(Rental, {
        tenant_id: createRentalDto.tenant_id,
        apartment_id: createRentalDto.apartment_id,
        start_date: createRentalDto.start_date,
        end_date: createRentalDto.end_date || null,
        monthly_rent: createRentalDto.monthly_rent,
        status,
      });

      const savedRental = await manager.save(Rental, rental);

      // Active rental sets apartment to Occupied
      if (status === RentalStatus.ACTIVE) {
        await manager.update(Apartment, createRentalDto.apartment_id, {
          status: ApartmentStatus.OCCUPIED,
        });
      }

      return savedRental;
    });
  }

  /**
   * List all rentals with optional filters and pagination.
   */
  async findAll(query: QueryRentalsDto): Promise<PaginatedRentals> {
    const page = query.page && query.page > 0 ? query.page : 1;
    const limit =
      query.limit && query.limit > 0 ? Math.min(query.limit, 100) : 20;
    const skip = (page - 1) * limit;

    const where: FindOptionsWhere<Rental> = {};

    if (query.tenant_id) {
      where.tenant_id = query.tenant_id;
    }
    if (query.apartment_id) {
      where.apartment_id = query.apartment_id;
    }
    if (query.status) {
      where.status = query.status;
    }

    const [data, total] = await this.rentalsRepository.findAndCount({
      where,
      skip,
      take: limit,
      order: { id: 'DESC' },
    });

    return {
      data,
      page,
      limit,
      total,
    };
  }

  /**
   * Read one rental by ID including linked tenant and apartment.
   */
  async findOne(id: number): Promise<Rental> {
    const rental = await this.rentalsRepository.findOne({
      where: { id },
      relations: {
        tenant: true,
        apartment: true,
      },
    });

    if (!rental) {
      throw new NotFoundException(`Rental with ID ${id} not found`);
    }

    return rental;
  }

  /**
   * Partially update an existing rental agreement.
   * Validates dates, status transitions, conflicts, and apartment occupancy sync.
   */
  async update(
    id: number,
    updateRentalDto: UpdateRentalDto,
  ): Promise<Rental> {
    if (
      updateRentalDto.monthly_rent !== undefined &&
      updateRentalDto.monthly_rent <= 0
    ) {
      throw new BadRequestException('monthly_rent must be a positive number');
    }

    return this.dataSource.transaction(async (manager) => {
      const rental = await manager.findOne(Rental, {
        where: { id },
      });

      if (!rental) {
        throw new NotFoundException(`Rental with ID ${id} not found`);
      }

      // Ended/Cancelled rentals cannot be reactivated by normal update
      if (
        (rental.status === RentalStatus.ENDED ||
          rental.status === RentalStatus.CANCELLED) &&
        updateRentalDto.status === RentalStatus.ACTIVE
      ) {
        throw new ConflictException(
          `Cannot reactivate a rental that is currently ${rental.status}`,
        );
      }

      // Date order validation
      const effectiveStart =
        updateRentalDto.start_date !== undefined
          ? updateRentalDto.start_date
          : rental.start_date;
      const effectiveEnd =
        updateRentalDto.end_date !== undefined
          ? updateRentalDto.end_date
          : rental.end_date;

      if (effectiveEnd && effectiveEnd < effectiveStart) {
        throw new BadRequestException(
          'end_date cannot be earlier than start_date',
        );
      }

      // Check tenant if updating tenant_id
      if (
        updateRentalDto.tenant_id &&
        updateRentalDto.tenant_id !== rental.tenant_id
      ) {
        const tenant = await manager.findOne(Tenant, {
          where: { id: updateRentalDto.tenant_id },
        });
        if (!tenant) {
          throw new NotFoundException(
            `Tenant with ID ${updateRentalDto.tenant_id} not found`,
          );
        }
      }

      // Check apartment conflict if updating apartment_id or setting to Active
      const targetApartmentId =
        updateRentalDto.apartment_id ?? rental.apartment_id;
      const targetStatus = updateRentalDto.status ?? rental.status;

      if (
        updateRentalDto.apartment_id &&
        updateRentalDto.apartment_id !== rental.apartment_id
      ) {
        const apartment = await manager.findOne(Apartment, {
          where: { id: updateRentalDto.apartment_id },
        });
        if (!apartment) {
          throw new NotFoundException(
            `Apartment with ID ${updateRentalDto.apartment_id} not found`,
          );
        }
      }

      if (targetStatus === RentalStatus.ACTIVE) {
        const conflictingRental = await manager.findOne(Rental, {
          where: {
            apartment_id: targetApartmentId,
            status: RentalStatus.ACTIVE,
          },
        });

        if (conflictingRental && conflictingRental.id !== rental.id) {
          throw new ConflictException(
            `Apartment with ID ${targetApartmentId} already has an active rental (Rental ID: ${conflictingRental.id})`,
          );
        }
      }

      const oldApartmentId = rental.apartment_id;
      const oldStatus = rental.status;

      // Apply updates
      if (updateRentalDto.tenant_id !== undefined) {
        rental.tenant_id = updateRentalDto.tenant_id;
      }
      if (updateRentalDto.apartment_id !== undefined) {
        rental.apartment_id = updateRentalDto.apartment_id;
      }
      if (updateRentalDto.start_date !== undefined) {
        rental.start_date = updateRentalDto.start_date;
      }
      if (updateRentalDto.end_date !== undefined) {
        rental.end_date = updateRentalDto.end_date;
      }
      if (updateRentalDto.monthly_rent !== undefined) {
        rental.monthly_rent = updateRentalDto.monthly_rent;
      }
      if (updateRentalDto.status !== undefined) {
        rental.status = updateRentalDto.status;
      }

      const updatedRental = await manager.save(Rental, rental);

      // Status synchronizations
      // If moving apartments while active
      if (oldApartmentId !== rental.apartment_id) {
        // Revert old apartment to Available if no other active rental
        const otherActiveOld = await manager.findOne(Rental, {
          where: { apartment_id: oldApartmentId, status: RentalStatus.ACTIVE },
        });
        if (!otherActiveOld) {
          await manager.update(Apartment, oldApartmentId, {
            status: ApartmentStatus.AVAILABLE,
          });
        }

        // Set new apartment to Occupied if active
        if (rental.status === RentalStatus.ACTIVE) {
          await manager.update(Apartment, rental.apartment_id, {
            status: ApartmentStatus.OCCUPIED,
          });
        }
      } else if (oldStatus !== rental.status) {
        if (rental.status === RentalStatus.ACTIVE) {
          await manager.update(Apartment, rental.apartment_id, {
            status: ApartmentStatus.OCCUPIED,
          });
        } else {
          // Rental changed from Active to Ended or Cancelled
          const otherActive = await manager.findOne(Rental, {
            where: {
              apartment_id: rental.apartment_id,
              status: RentalStatus.ACTIVE,
            },
          });
          if (!otherActive) {
            await manager.update(Apartment, rental.apartment_id, {
              status: ApartmentStatus.AVAILABLE,
            });
          }
        }
      }

      return updatedRental;
    });
  }

  /**
   * Delete a rental record.
   * Atomically reverts apartment to Available if this was an active rental.
   */
  async remove(id: number): Promise<void> {
    return this.dataSource.transaction(async (manager) => {
      const rental = await manager.findOne(Rental, {
        where: { id },
      });

      if (!rental) {
        throw new NotFoundException(`Rental with ID ${id} not found`);
      }

      const wasActive = rental.status === RentalStatus.ACTIVE;
      const apartmentId = rental.apartment_id;

      await manager.remove(Rental, rental);

      if (wasActive) {
        const otherActive = await manager.findOne(Rental, {
          where: {
            apartment_id: apartmentId,
            status: RentalStatus.ACTIVE,
          },
        });

        if (!otherActive) {
          await manager.update(Apartment, apartmentId, {
            status: ApartmentStatus.AVAILABLE,
          });
        }
      }
    });
  }

  /**
   * List all Active rentals.
   */
  async findActive(query?: QueryActiveRentalsDto): Promise<{ data: Rental[] }> {
    const where: FindOptionsWhere<Rental> = {
      status: RentalStatus.ACTIVE,
    };

    if (query?.tenant_id) {
      where.tenant_id = query.tenant_id;
    }
    if (query?.apartment_id) {
      where.apartment_id = query.apartment_id;
    }

    const data = await this.rentalsRepository.find({
      where,
      order: { id: 'DESC' },
    });

    return { data };
  }

  /**
   * End an active rental.
   * Requires end_date, transitions status to Ended, updates apartment to Available.
   */
  async endRental(id: number, endRentalDto: EndRentalDto): Promise<Rental> {
    return this.dataSource.transaction(async (manager) => {
      const rental = await manager.findOne(Rental, {
        where: { id },
      });

      if (!rental) {
        throw new NotFoundException(`Rental with ID ${id} not found`);
      }

      if (rental.status !== RentalStatus.ACTIVE) {
        throw new ConflictException(
          `Cannot end a rental that is currently '${rental.status}' (must be Active)`,
        );
      }

      if (endRentalDto.end_date < rental.start_date) {
        throw new BadRequestException(
          'end_date cannot be earlier than start_date',
        );
      }

      rental.status = RentalStatus.ENDED;
      rental.end_date = endRentalDto.end_date;

      const savedRental = await manager.save(Rental, rental);

      // Check if another active rental exists for this apartment
      const otherActive = await manager.findOne(Rental, {
        where: {
          apartment_id: rental.apartment_id,
          status: RentalStatus.ACTIVE,
        },
      });

      if (!otherActive) {
        await manager.update(Apartment, rental.apartment_id, {
          status: ApartmentStatus.AVAILABLE,
        });
      }

      return savedRental;
    });
  }

  /**
   * Cancel an active rental.
   * Transitions status to Cancelled, updates apartment to Available.
   */
  async cancelRental(
    id: number,
    _cancelRentalDto?: CancelRentalDto,
  ): Promise<Rental> {
    return this.dataSource.transaction(async (manager) => {
      const rental = await manager.findOne(Rental, {
        where: { id },
      });

      if (!rental) {
        throw new NotFoundException(`Rental with ID ${id} not found`);
      }

      if (rental.status !== RentalStatus.ACTIVE) {
        throw new ConflictException(
          `Cannot cancel a rental that is currently '${rental.status}' (must be Active)`,
        );
      }

      rental.status = RentalStatus.CANCELLED;

      const savedRental = await manager.save(Rental, rental);

      const otherActive = await manager.findOne(Rental, {
        where: {
          apartment_id: rental.apartment_id,
          status: RentalStatus.ACTIVE,
        },
      });

      if (!otherActive) {
        await manager.update(Apartment, rental.apartment_id, {
          status: ApartmentStatus.AVAILABLE,
        });
      }

      return savedRental;
    });
  }

  /**
   * Resolve tenant linked to a rental.
   */
  async findRentalTenant(id: number): Promise<{ data: Tenant }> {
    const rental = await this.rentalsRepository.findOne({
      where: { id },
    });

    if (!rental) {
      throw new NotFoundException(`Rental with ID ${id} not found`);
    }

    const tenant = await this.tenantsRepository.findOne({
      where: { id: rental.tenant_id },
    });

    if (!tenant) {
      throw new NotFoundException(
        `Tenant with ID ${rental.tenant_id} linked to rental ${id} not found`,
      );
    }

    return { data: tenant };
  }

  /**
   * Resolve apartment linked to a rental.
   */
  async findRentalApartment(id: number): Promise<{ data: Apartment }> {
    const rental = await this.rentalsRepository.findOne({
      where: { id },
    });

    if (!rental) {
      throw new NotFoundException(`Rental with ID ${id} not found`);
    }

    const apartment = await this.apartmentsRepository.findOne({
      where: { id: rental.apartment_id },
    });

    if (!apartment) {
      throw new NotFoundException(
        `Apartment with ID ${rental.apartment_id} linked to rental ${id} not found`,
      );
    }

    return { data: apartment };
  }

  /**
   * List all rentals for a specific apartment.
   */
  async findByApartment(
    apartmentId: number,
    status?: RentalStatus,
  ): Promise<{ data: Rental[] }> {
    const apartment = await this.apartmentsRepository.findOne({
      where: { id: apartmentId },
    });

    if (!apartment) {
      throw new NotFoundException(
        `Apartment with ID ${apartmentId} not found`,
      );
    }

    const where: FindOptionsWhere<Rental> = {
      apartment_id: apartmentId,
    };

    if (status) {
      where.status = status;
    }

    const data = await this.rentalsRepository.find({
      where,
      order: { id: 'DESC' },
    });

    return { data };
  }

  /**
   * List all rentals for a specific tenant.
   */
  async findByTenant(
    tenantId: number,
    status?: RentalStatus,
  ): Promise<{ data: Rental[] }> {
    const tenant = await this.tenantsRepository.findOne({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new NotFoundException(`Tenant with ID ${tenantId} not found`);
    }

    const where: FindOptionsWhere<Rental> = {
      tenant_id: tenantId,
    };

    if (status) {
      where.status = status;
    }

    const data = await this.rentalsRepository.find({
      where,
      order: { id: 'DESC' },
    });

    return { data };
  }

  /**
   * Diagnose active rentals that conflict on the same apartment.
   */
  async findConflicts(): Promise<{
    data: Array<{
      rental_id: number;
      apartment_id: number;
      tenant_id: number;
      status: string;
      start_date: string;
      end_date: string | null;
    }>;
  }> {
    // Subquery to find apartment IDs having more than one Active rental
    const conflictingRentals = await this.rentalsRepository
      .createQueryBuilder('rental')
      .where('rental.status = :status', { status: RentalStatus.ACTIVE })
      .andWhere((qb) => {
        const subQuery = qb
          .subQuery()
          .select('r2.apartment_id')
          .from(Rental, 'r2')
          .where('r2.status = :subStatus')
          .groupBy('r2.apartment_id')
          .having('COUNT(r2.id) > 1')
          .getQuery();
        return 'rental.apartment_id IN ' + subQuery;
      })
      .setParameter('subStatus', RentalStatus.ACTIVE)
      .orderBy('rental.apartment_id', 'ASC')
      .addOrderBy('rental.id', 'ASC')
      .getMany();

    const data = conflictingRentals.map((r) => ({
      rental_id: r.id,
      apartment_id: r.apartment_id,
      tenant_id: r.tenant_id,
      status: r.status,
      start_date: r.start_date,
      end_date: r.end_date,
    }));

    return { data };
  }
}
