import type { RsvpInput } from "../domain/rsvp";

/** Ce dont le cas d'usage a besoin, et rien de plus (ségrégation des interfaces). */
export interface RsvpWriter {
  submit(input: RsvpInput): Promise<void>;
}
