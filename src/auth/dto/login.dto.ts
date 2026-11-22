import {
  IsEmail,
  IsString,
  IsNotEmpty,
  MinLength,
  Matches,
} from 'class-validator';

/**
 * LoginDto — request shape for POST /auth/login.
 *
 * Validation rules:
 * - email: required, valid email format.
 * - password: required, non-empty string, minimum length enforced in the
 *   same style as the rest of the project's DTOs.
 */
export class LoginDto {
  @IsEmail({}, { message: 'email must be a valid email address' })
  @IsNotEmpty({ message: 'email is required' })
  email: string;

  @IsString({ message: 'password must be a string' })
  @IsNotEmpty({ message: 'password is required' })
  @MinLength(6, { message: 'password must be at least 6 characters' })
  @Matches(/^[A-Za-z0-9!@#$%^&*()\-_=+{};:,<.>/~`[\]\\|]*$/, {
    message: 'password contains invalid characters',
  })
  password: string;
}
