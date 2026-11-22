import { IsOptional, IsString } from 'class-validator';

/**
 * CancelRentalDto — payload for RENT-008 `PATCH /rentals/:id/cancel`.
 *
 * Requirements:
 * - remarks: optional string describing cancellation reason
 */
export class CancelRentalDto {
  @IsOptional()
  @IsString({ message: 'remarks must be a string' })
  remarks?: string;
}
