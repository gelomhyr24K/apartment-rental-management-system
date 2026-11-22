import {
  IsInt,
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
 * UpdateRentalDto — payload for RENT-004 `PATCH /rentals/:id`.
 *
 * All fields are optional. Business rules and state transitions are enforced
 * in the service layer.
 */
export class UpdateRentalDto {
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
  @IsDateString(
    {},
    { message: 'start_date must be a valid ISO date string (YYYY-MM-DD)' },
  )
  start_date?: string;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'end_date must be a valid ISO date string (YYYY-MM-DD)' },
  )
  end_date?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'monthly_rent must be a number' })
  @IsPositive({ message: 'monthly_rent must be a positive number' })
  monthly_rent?: number;

  @IsOptional()
  @IsEnum(RentalStatus, {
    message: 'status must be one of: Active, Ended, Cancelled',
  })
  status?: RentalStatus;
}
