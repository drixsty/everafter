import type { StickerName } from "../../domain/scenes";
import { ClapSticker } from "./clap-sticker";
import { DiamondSticker } from "./diamond-sticker";
import { DiceSticker } from "./dice-sticker";
import { EnvelopeSticker } from "./envelope-sticker";
import { GiftSticker } from "./gift-sticker";
import { PlaneSticker } from "./plane-sticker";
import type { StickerProps } from "./sticker-props";

const registry: Record<StickerName, (props: StickerProps) => React.JSX.Element> = {
  clap: ClapSticker,
  plane: PlaneSticker,
  diamond: DiamondSticker,
  dice: DiceSticker,
  gift: GiftSticker,
  envelope: EnvelopeSticker,
};

/** Point d'entrée unique : ajouter un sticker = un fichier + une ligne ici. */
export function Sticker({ name, className }: StickerProps & { readonly name: StickerName }) {
  const Component = registry[name];
  return <Component className={className} />;
}
