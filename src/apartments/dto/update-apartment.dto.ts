import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsInt,
  Min,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { ApartmentStatus } from '../../entities/apartment.entity.js';

/**
 * UpdateApartmentDto — payload for APART-004 `PATCH /apartments/:id`.
 *
 * All fields are optional. Any provided field is validated against the same rules.
 */
export class UpdateApartmentDto {
  @IsOptional()
  @IsString({ message: 'unit_number must be a string' })
  @IsNotEmpty({ message: 'unit_number cannot be empty' })
  unit_number?: string;

  @IsOptional()
  @IsString({ message: 'type must be a string' })
  @IsNotEmpty({ message: 'type cannot be empty' })
  type?: string;

  @IsOptional()
  @IsNumber({}, { message: 'monthly_rent must be a number' })
  @IsPositive({ message: 'monthly_rent must be a positive number' })
  monthly_rent?: number;

  @IsOptional()
  @IsInt({ message: 'bedrooms must be an integer' })
  @Min(0, { message: 'bedrooms must be non-negative' })
  bedrooms?: number;

  @IsOptional()
  @IsNumber({}, { message: 'bathrooms must be a number' })
  @Min(0, { message: 'bathrooms must be non-negative' })
  bathrooms?: number;

  @IsOptional()
  @IsEnum(ApartmentStatus, {
    message: 'status must be one of: Available, Occupied, Maintenance',
  })
  status?: ApartmentStatus;

  @IsOptional()
  @IsString({ message: 'description must be a string' })
  description?: string;
}
