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
 * CreateApartmentDto — payload for APART-001 `POST /apartments`.
 *
 * Validation rules:
 * - unit_number: required string, non-empty
 * - type: required string, non-empty
 * - monthly_rent: required positive number (> 0)
 * - bedrooms: required non-negative integer (>= 0)
 * - bathrooms: required non-negative number (>= 0)
 * - status: optional enum ('Available' | 'Occupied' | 'Maintenance')
 * - description: optional string
 */
export class CreateApartmentDto {
  @IsString({ message: 'unit_number must be a string' })
  @IsNotEmpty({ message: 'unit_number is required' })
  unit_number: string;

  @IsString({ message: 'type must be a string' })
  @IsNotEmpty({ message: 'type is required' })
  type: string;

  @IsNumber({}, { message: 'monthly_rent must be a number' })
  @IsPositive({ message: 'monthly_rent must be a positive number' })
  monthly_rent: number;

  @IsInt({ message: 'bedrooms must be an integer' })
  @Min(0, { message: 'bedrooms must be non-negative' })
  bedrooms: number;

  @IsNumber({}, { message: 'bathrooms must be a number' })
  @Min(0, { message: 'bathrooms must be non-negative' })
  bathrooms: number;

  @IsOptional()
  @IsEnum(ApartmentStatus, {
    message: 'status must be one of: Available, Occupied, Maintenance',
  })
  status?: ApartmentStatus;

  @IsOptional()
  @IsString({ message: 'description must be a string' })
  description?: string;
}
