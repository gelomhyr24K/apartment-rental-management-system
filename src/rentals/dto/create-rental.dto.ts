import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsOptional,
  IsDateString,
  IsEnum,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { RentalStatus } from '../../entities/rental.entity.js';

/**
 * CreateRentalDto — payload for RENT-001 `POST /rentals`.
 *
 * Validation rules:
 * - tenant_id: required positive integer referencing an existing tenant
 * - apartment_id: required positive integer referencing an existing apartment
 * - start_date: required ISO date string (YYYY-MM-DD)
 * - end_date: optional ISO date string (YYYY-MM-DD); must not precede start_date
 * - monthly_rent: required positive number (> 0)
 * - status: optional enum ('Active' | 'Ended' | 'Cancelled'), defaults to 'Active'
 */
export class CreateRentalDto {
  @Type(() => Number)
  @IsInt({ message: 'tenant_id must be an integer' })
  @Min(1, { message: 'tenant_id must be at least 1' })
  @IsNotEmpty({ message: 'tenant_id is required' })
  tenant_id: number;

  @Type(() => Number)
  @IsInt({ message: 'apartment_id must be an integer' })
  @Min(1, { message: 'apartment_id must be at least 1' })
  @IsNotEmpty({ message: 'apartment_id is required' })
  apartment_id: number;

  @IsDateString(
    {},
    { message: 'start_date must be a valid ISO date string (YYYY-MM-DD)' },
  )
  @IsNotEmpty({ message: 'start_date is required' })
  start_date: string;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'end_date must be a valid ISO date string (YYYY-MM-DD)' },
  )
  end_date?: string;

  @Type(() => Number)
  @IsNumber({}, { message: 'monthly_rent must be a number' })
  @IsPositive({ message: 'monthly_rent must be a positive number' })
  monthly_rent: number;

  @IsOptional()
  @IsEnum(RentalStatus, {
    message: 'status must be one of: Active, Ended, Cancelled',
  })
  status?: RentalStatus;
}
