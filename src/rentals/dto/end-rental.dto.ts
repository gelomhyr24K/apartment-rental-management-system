import { IsDateString, IsNotEmpty } from 'class-validator';

/**
 * EndRentalDto — payload for RENT-007 `PATCH /rentals/:id/end`.
 *
 * Requirements:
 * - end_date: required ISO date string (YYYY-MM-DD)
 */
export class EndRentalDto {
  @IsDateString(
    {},
    { message: 'end_date must be a valid ISO date string (YYYY-MM-DD)' },
  )
  @IsNotEmpty({ message: 'end_date is required' })
  end_date: string;
}
