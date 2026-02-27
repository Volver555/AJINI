// Import entities first
import { User } from './user.entity';
import { Admin } from './admin.entity';
import { Vehicle } from './vehicle.entity';
import { Trip } from './trip.entity';
import { Station } from './station.entity';
import { Reservation, ReservationStatus } from './reservation.entity';
import { Review } from './review.entity';
import { Message } from './message.entity';
import { Contact } from './contact.entity';
import { PasswordReset } from './password-reset.entity';

// Re-export for other modules
export { User } from './user.entity';
export { Admin } from './admin.entity';
export { Vehicle } from './vehicle.entity';
export { Trip } from './trip.entity';
export { Station } from './station.entity';
export { Reservation, ReservationStatus } from './reservation.entity';
export { Review } from './review.entity';
export { Message } from './message.entity';
export { Contact } from './contact.entity';
export { PasswordReset } from './password-reset.entity';

// Export only entity classes (not enums) for TypeORM
export const entities = [
  User,
  Admin,
  Vehicle,
  Trip,
  Station,
  Reservation,
  Review,
  Message,
  Contact,
  PasswordReset,
];

