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
import { TenantsService, PaginatedTenants } from './tenants.service.js';
import { CreateTenantDto } from './dto/create-tenant.dto.js';
import { UpdateTenantDto } from './dto/update-tenant.dto.js';
import { QueryTenantsDto } from './dto/query-tenants.dto.js';
import { Tenant } from '../entities/tenant.entity.js';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard.js';

/**
 * TenantsController exposes the Tenants REST API endpoints:
 *
 * POST   /tenants                    — Create a new tenant (201)
 * GET    /tenants                    — List all tenants with pagination (200)
 * GET    /tenants/:id/rentals/active — List active rentals for tenant (200)
 * GET    /tenants/:id/rentals        — List all rentals for tenant (200)
 * GET    /tenants/:id                — Retrieve tenant by numeric ID (200)
 * PATCH  /tenants/:id                — Partially update a tenant (200)
 * DELETE /tenants/:id                — Delete a tenant (204)
 *
 * All endpoints are protected by JwtAuthGuard (require Authorization: Bearer <JWT>).
 */
@UseGuards(JwtAuthGuard)
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  /**
   * Create a new tenant record.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createTenantDto: CreateTenantDto): Promise<Tenant> {
    return this.tenantsService.create(createTenantDto);
  }

  /**
   * List all tenants with pagination.
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() query: QueryTenantsDto): Promise<PaginatedTenants> {
    return this.tenantsService.findAll(query);
  }

  /**
   * List only active rentals for a specific tenant.
   * Placed before :id/rentals for explicit route matching clarity.
   */
  @Get(':id/rentals/active')
  @HttpCode(HttpStatus.OK)
  async findActiveRentals(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ data: any[] }> {
    return this.tenantsService.findActiveRentals(id);
  }

  /**
   * List all rentals for a specific tenant.
   */
  @Get(':id/rentals')
  @HttpCode(HttpStatus.OK)
  async findRentals(
    @Param('id', ParseIntPipe) id: number,
    @Query('status') status?: string,
  ): Promise<{ data: any[] }> {
    return this.tenantsService.findRentals(id, status);
  }

  /**
   * Read one tenant by numeric ID.
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Tenant> {
    return this.tenantsService.findOne(id);
  }

  /**
   * Partially update an existing tenant.
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTenantDto: UpdateTenantDto,
  ): Promise<Tenant> {
    return this.tenantsService.update(id, updateTenantDto);
  }

  /**
   * Delete a tenant business record.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.tenantsService.remove(id);
  }
}
