/** Les chapitres du site, dans l'ordre du menu. */
export const navItems = [
  { key: "programme", href: "/programme" },
  { key: "voyage", href: "/voyage" },
  { key: "traditions", href: "/traditions" },
  { key: "jeux", href: "/jeux" },
  { key: "infos", href: "/infos" },
] as const;

export type NavKey = (typeof navItems)[number]["key"];
