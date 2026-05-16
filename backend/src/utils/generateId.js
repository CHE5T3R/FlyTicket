import { v4 as uuidv4 } from 'uuid';

/** flight_id ve ticket_id için string benzersiz kimlik */
export function generateId() {
  return uuidv4();
}
