/**
 * Modèle d'invitation fourni par le client (envoi 3).
 * Déposez le visuel dans /public (ex. /invitation-template.png, format portrait)
 * puis placez les zones en pourcentage du visuel. Sans visuel, la carte
 * Everafter par défaut est utilisée.
 */
export interface TemplateZone {
  readonly top: number;
  readonly left: number;
  readonly width: number;
}

export interface InvitationTemplate {
  readonly background: string | null;
  readonly aspectRatio: string;
  readonly zones: {
    readonly guest: TemplateZone;
    readonly day: TemplateZone;
    readonly seat: TemplateZone;
    readonly qr: TemplateZone;
  };
}

export const invitationTemplate: InvitationTemplate = {
  background: null,
  aspectRatio: "3 / 4",
  zones: {
    guest: { top: 38, left: 10, width: 80 },
    day: { top: 50, left: 10, width: 80 },
    seat: { top: 58, left: 10, width: 80 },
    qr: { top: 66, left: 35, width: 30 },
  },
};
