import { IsOptional, IsInt, Min, Max, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApartmentStatus } from '../../entities/apartment.entity.js';

/**
 * QueryApartmentsDto — query parameters for APART-002 `GET /apartments`
 * and APART-006 `GET /apartments/available`.
 */
export class QueryApartmentsDto {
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
  @IsEnum(ApartmentStatus, {
    message: 'status must be one of: Available, Occupied, Maintenance',
  })
  status?: ApartmentStatus;
}
