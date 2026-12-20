import type { RoleId } from "../domain/roles";

export interface RoleStorage {
  load(): RoleId | null;
  save(role: RoleId): void;
}
