import { isRoleId } from "../domain/roles";
import type { RoleStorage } from "../ports/role-storage";

const KEY = "everafter:role:v1";

export const localRoleStorage: RoleStorage = {
  load() {
    try {
      const value = window.localStorage.getItem(KEY);
      return isRoleId(value) ? value : null;
    } catch {
      return null;
    }
  },
  save(role) {
    try {
      window.localStorage.setItem(KEY, role);
    } catch {
      // Navigation privée : le parcours reste celui par défaut.
    }
  },
};
