import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ApartmentsService, PaginatedApartments } from './apartments.service.js';
import { CreateApartmentDto } from './dto/create-apartment.dto.js';
import { UpdateApartmentDto } from './dto/update-apartment.dto.js';
import { QueryApartmentsDto } from './dto/query-apartments.dto.js';
import { Apartment } from '../entities/apartment.entity.js';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard.js';

/**
 * ApartmentsController exposes the Apartments REST API endpoints:
 *
 * POST   /apartments             — Create a new apartment (201)
 * GET    /apartments             — List all apartments with pagination/filtering (200)
 * GET    /apartments/available   — List available apartments (200)
 * GET    /apartments/:id         — Retrieve apartment by ID (200)
 * PATCH  /apartments/:id         — Partially update an apartment (200)
 * DELETE /apartments/:id         — Delete an apartment (204)
 * GET    /apartments/:id/rentals — List rentals for an apartment (200)
 *
 * All endpoints are protected by JwtAuthGuard (require Authorization: Bearer <JWT>).
 */
@UseGuards(JwtAuthGuard)
@Controller('apartments')
export class ApartmentsController {
  constructor(private readonly apartmentsService: ApartmentsService) {}

  /**
   * Create a new apartment.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createApartmentDto: CreateApartmentDto,
  ): Promise<Apartment> {
    return this.apartmentsService.create(createApartmentDto);
  }

  /**
   * List all apartments (supports pagination and status filter).
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(
    @Query() query: QueryApartmentsDto,
  ): Promise<PaginatedApartments> {
    return this.apartmentsService.findAll(query);
  }

  /**
   * List only Available apartments.
   * Declared before /:id to avoid route collision.
   */
  @Get('available')
  @HttpCode(HttpStatus.OK)
  async findAvailable(
    @Query() query: QueryApartmentsDto,
  ): Promise<PaginatedApartments> {
    return this.apartmentsService.findAvailable(query);
  }

  /**
   * Read one apartment by ID.
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<Apartment> {
    return this.apartmentsService.findOne(id);
  }

  /**
   * Partially update an apartment.
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateApartmentDto: UpdateApartmentDto,
  ): Promise<Apartment> {
    return this.apartmentsService.update(id, updateApartmentDto);
  }

  /**
   * Delete an apartment.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    return this.apartmentsService.remove(id);
  }

  /**
   * List rentals for an apartment.
   */
  @Get(':id/rentals')
  @HttpCode(HttpStatus.OK)
  async findRentals(
    @Param('id', ParseIntPipe) id: number,
    @Query('status') status?: string,
  ): Promise<{ data: any[] }> {
    return this.apartmentsService.findRentals(id, status);
  }
}
