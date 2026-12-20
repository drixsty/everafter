import { roles } from "@/features/journey/domain/roles";
import { RoleCard } from "./role-card";

/** L'éventail de cartes : un jeu distribué en arc sur ordinateur, un carrousel au pouce sur mobile. */
export function RoleDeck() {
  const middle = (roles.length - 1) / 2;
  return (
    <div className="-mx-[6vw] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[6vw] pb-20 pt-6 [scrollbar-width:none] md:mx-0 md:justify-center md:gap-0 md:overflow-visible md:px-0 md:pt-10">
      {roles.map((role, index) => (
        <RoleCard key={role.id} role={role} offset={index - middle} order={index} />
      ))}
    </div>
  );
}
