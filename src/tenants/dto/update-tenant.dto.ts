import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEmail,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

/**
 * UpdateTenantDto — payload for TEN-004 `PATCH /tenants/:id`.
 *
 * All fields are optional. When provided, rules apply:
 * - full_name: non-empty string, max 191 chars (trimmed)
 * - email: valid email address, max 191 chars
 * - phone: string, max 45 chars
 * - remarks: string
 */
export class UpdateTenantDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'full_name must be a string' })
  @IsNotEmpty({ message: 'full_name cannot be empty' })
  @MaxLength(191, { message: 'full_name cannot exceed 191 characters' })
  full_name?: string;

  @IsOptional()
  @IsEmail({}, { message: 'email must be a valid email address' })
  @MaxLength(191, { message: 'email cannot exceed 191 characters' })
  email?: string;

  @IsOptional()
  @IsString({ message: 'phone must be a string' })
  @MaxLength(45, { message: 'phone cannot exceed 45 characters' })
  phone?: string;

  @IsOptional()
  @IsString({ message: 'remarks must be a string' })
  remarks?: string;
}
