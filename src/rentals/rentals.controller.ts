import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guard/jwt-auth.guard.js';
import { RentalsService } from './rentals.service.js';
import { CreateRentalDto } from './dto/create-rental.dto.js';
import { UpdateRentalDto } from './dto/update-rental.dto.js';
import { EndRentalDto } from './dto/end-rental.dto.js';
import { CancelRentalDto } from './dto/cancel-rental.dto.js';
import {
  QueryRentalsDto,
  QueryActiveRentalsDto,
} from './dto/query-rentals.dto.js';
import { RentalStatus } from '../entities/rental.entity.js';

@Controller('rentals')
@UseGuards(JwtAuthGuard)
export class RentalsController {
  constructor(private readonly rentalsService: RentalsService) {}

  /**
   * Create a new rental agreement.
   * Path: POST /rentals
   * Response: 201 Created
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createRentalDto: CreateRentalDto) {
    return this.rentalsService.create(createRentalDto);
  }

  /**
   * List all rentals (with optional filters).
   * Path: GET /rentals
   * Response: 200 OK
   */
  @Get()
  findAll(@Query() query: QueryRentalsDto) {
    return this.rentalsService.findAll(query);
  }

  /**
   * List all Active rentals.
   * Path: GET /rentals/active
   * Response: 200 OK
   */
  @Get('active')
  findActive(@Query() query: QueryActiveRentalsDto) {
    return this.rentalsService.findActive(query);
  }

  /**
   * Diagnose active rentals that conflict on the same apartment.
   * Path: GET /rentals/conflicts
   * Response: 200 OK
   */
  @Get('conflicts')
  findConflicts() {
    return this.rentalsService.findConflicts();
  }

  /**
   * List all rentals for a specific apartment.
   * Path: GET /rentals/by-apartment/:apartmentId
   * Response: 200 OK
   */
  @Get('by-apartment/:apartmentId')
  findByApartment(
    @Param('apartmentId', ParseIntPipe) apartmentId: number,
    @Query('status') status?: RentalStatus,
  ) {
    return this.rentalsService.findByApartment(apartmentId, status);
  }

  /**
   * List all rentals for a specific tenant.
   * Path: GET /rentals/by-tenant/:tenantId
   * Response: 200 OK
   */
  @Get('by-tenant/:tenantId')
  findByTenant(
    @Param('tenantId', ParseIntPipe) tenantId: number,
    @Query('status') status?: RentalStatus,
  ) {
    return this.rentalsService.findByTenant(tenantId, status);
  }

  /**
   * Resolve tenant linked to a rental.
   * Path: GET /rentals/:id/tenant
   * Response: 200 OK
   */
  @Get(':id/tenant')
  findRentalTenant(@Param('id', ParseIntPipe) id: number) {
    return this.rentalsService.findRentalTenant(id);
  }

  /**
   * Resolve apartment linked to a rental.
   * Path: GET /rentals/:id/apartment
   * Response: 200 OK
   */
  @Get(':id/apartment')
  findRentalApartment(@Param('id', ParseIntPipe) id: number) {
    return this.rentalsService.findRentalApartment(id);
  }

  /**
   * End an active rental.
   * Path: PATCH /rentals/:id/end
   * Response: 200 OK
   */
  @Patch(':id/end')
  endRental(
    @Param('id', ParseIntPipe) id: number,
    @Body() endRentalDto: EndRentalDto,
  ) {
    return this.rentalsService.endRental(id, endRentalDto);
  }

  /**
   * Cancel an active rental.
   * Path: PATCH /rentals/:id/cancel
   * Response: 200 OK
   */
  @Patch(':id/cancel')
  cancelRental(
    @Param('id', ParseIntPipe) id: number,
    @Body() cancelRentalDto: CancelRentalDto,
  ) {
    return this.rentalsService.cancelRental(id, cancelRentalDto);
  }

  /**
   * Read one rental by ID with linked tenant and apartment.
   * Path: GET /rentals/:id
   * Response: 200 OK
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.rentalsService.findOne(id);
  }

  /**
   * Partially update a rental.
   * Path: PATCH /rentals/:id
   * Response: 200 OK
   */
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRentalDto: UpdateRentalDto,
  ) {
    return this.rentalsService.update(id, updateRentalDto);
  }

  /**
   * Delete a rental.
   * Path: DELETE /rentals/:id
   * Response: 204 No Content
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.rentalsService.remove(id);
  }
}
