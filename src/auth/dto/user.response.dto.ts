import { Expose } from 'class-transformer';

/**
 * UserResponseDto — safe shape returned to API clients.
 *
 * Expose() deliberately omits passwordHash (and any other internal field),
 * so converting a User entity never leaks the password hash or internal metadata.
 * Response shape: { id, name, email, role }.
 */
export class UserResponseDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  email: string;

  @Expose()
  role: string;
}
