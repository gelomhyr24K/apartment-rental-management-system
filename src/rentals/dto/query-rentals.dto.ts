import { IsOptional, IsInt, Min, Max, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { RentalStatus } from '../../entities/rental.entity.js';

/**
 * QueryRentalsDto — query parameters for RENT-002 `GET /rentals`.
 */
export class QueryRentalsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'page must be an integer' })
  @Min(1, { message: 'page must be at least 1' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit must be an integer' })
  @Min(1, { message: 'limit must be at least 1' })
  @Max(100, { message: 'limit cannot exceed 100' })
  limit?: number = 20;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'tenant_id must be an integer' })
  @Min(1, { message: 'tenant_id must be at least 1' })
  tenant_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'apartment_id must be an integer' })
  @Min(1, { message: 'apartment_id must be at least 1' })
  apartment_id?: number;

  @IsOptional()
  @IsEnum(RentalStatus, {
    message: 'status must be one of: Active, Ended, Cancelled',
  })
  status?: RentalStatus;
}

/**
 * QueryActiveRentalsDto — query parameters for RENT-006 `GET /rentals/active`.
 */
export class QueryActiveRentalsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'tenant_id must be an integer' })
  @Min(1, { message: 'tenant_id must be at least 1' })
  tenant_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'apartment_id must be an integer' })
  @Min(1, { message: 'apartment_id must be at least 1' })
  apartment_id?: number;
}
