import { describe, expect, it, vi } from "vitest";
import { ScannerPanel } from "@/features/access-control/ui/scanner-panel";
import { AdminPageHeader } from "@/features/admin-shell/ui/admin-page-header";
import { ClueBoard } from "@/features/clues/ui/clue-board";
import { ClueCounter } from "@/features/clues/ui/clue-counter";
import { ClueProvider } from "@/features/clues/ui/clue-provider";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import type { LocalizedCluesConfig } from "@/features/clues/domain/clues-schema";
import { WhoIsWhoGame } from "@/features/games/who-is-who/ui/who-is-who-game";
import { GuestList } from "@/features/guests/ui/guest-list";
import { FolderDeck } from "@/features/home/ui/folder-deck";
import { JourneyProvider } from "@/features/journey/ui/journey-provider";
import { SceneMenu } from "@/features/journey/ui/scene-menu";
import { RsvpDrawerProvider } from "@/features/rsvp/ui/rsvp-drawer";
import { RsvpForm } from "@/features/rsvp/ui/rsvp-form";
import { RsvpSuccess } from "@/features/rsvp/ui/rsvp-success";
import type { LocalizedWeddingConfig } from "@/features/wedding/domain/wedding-schema";
import { ProgrammeViewer } from "@/features/wedding/ui/programme-viewer";
import { WeddingProvider } from "@/features/wedding/ui/wedding-provider";
import { renderWithIntl } from "@/test/render-ui";

vi.mock("next/image", () => ({
  default: ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} />
  ),
}));

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  usePathname: () => "/programme",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  redirect: vi.fn(),
  getPathname: ({ href }: { href: string }) => href,
}));

vi.mock("@/features/rsvp/actions/submit-rsvp-action", () => ({
  submitRsvpAction: vi.fn(),
}));
vi.mock("@/features/guests/actions/review-guest-action", () => ({
  reviewGuestAction: vi.fn(),
}));
vi.mock("@/features/access-control/infrastructure/server-action-gateway", () => ({
  serverActionRoster: { fetch: vi.fn() },
  serverActionVerifier: { verify: vi.fn() },
}));

const customWedding: LocalizedWeddingConfig = {
  couple: { first: "Maya", second: "Leo", initials: "M·L" },
  city: "Yaoundé",
  timezone: "Africa/Douala",
  startsAt: "2028-06-10T10:00:00+01:00",
  rsvpDeadline: "2028-05-01",
  monthBadge: "06.2028",
  saveTheDateVideo: "/media/custom-video.mp4",
  studio: { name: "Atelier Test", url: "https://atelier.example.com" },
  days: [
    {
      id: 1,
      code: "dot",
      startsAt: "2028-06-10T10:00:00+01:00",
      hasSeating: false,
      confirmed: true,
      image: "/media/cards/traditions.jpg",
      label: "Coutume",
      title: "Cérémonie coutumière",
      description: "Chez la famille.",
      venue: "Quartier Bastos",
      address: "Avenue du Lac",
      dress: "Ndop royal",
    },
    {
      id: 2,
      code: "mairie",
      startsAt: "2028-06-11T11:00:00+01:00",
      hasSeating: false,
      confirmed: false,
      image: "/media/cards/programme.jpg",
      label: "Civile",
      title: "Acte civil",
      description: "Signature officielle.",
      venue: "Hôtel de ville",
      address: "",
      dress: "Costume clair",
    },
    {
      id: 3,
      code: "eglise-soiree",
      startsAt: "2028-06-12T15:00:00+01:00",
      hasSeating: true,
      confirmed: true,
      image: "/media/cards/rsvp.jpg",
      label: "Grande fête",
      title: "Messe et gala",
      description: "Soirée de célébration.",
      venue: "Palais des Congrès",
      address: "Colline Nkolnyada",
      dress: "Tenue de gala",
    },
  ],
};

const customClues: LocalizedCluesConfig = {
  secretWord: "OR",
  reward: "Message secret personnalisé",
  items: [
    { id: "home", letterIndex: 1, title: "Premier mot", story: "Histoire 1" },
    { id: "programme", letterIndex: 0, title: "Second mot", story: "Histoire 2" },
  ],
};

const wrap = (ui: React.ReactElement) => (
  <WeddingProvider config={customWedding}>
    <JourneyProvider>
      <ClueProvider config={customClues}>
        <RsvpDrawerProvider whoPromptIds={["morning-person", "chef-2027"]}>
          {ui}
        </RsvpDrawerProvider>
      </ClueProvider>
    </JourneyProvider>
  </WeddingProvider>
);

describe("Intégration UI — configuration dynamique YAML", () => {
  it("FolderDeck, SceneMenu et AdminPageHeader reflètent wedding.yaml", () => {
    const homeHtml = renderWithIntl(wrap(<FolderDeck />));
    expect(homeHtml).toContain("Maya");
    expect(homeHtml).toContain("Leo");
    expect(homeHtml).toContain("M·L");
    expect(homeHtml).toContain("Yaoundé");
    expect(homeHtml).toContain("06.2028");
    expect(homeHtml).toContain("/media/custom-video.mp4");

    const menuHtml = renderWithIntl(wrap(<SceneMenu />));
    expect(menuHtml).toContain("M·L");

    const adminHeaderHtml = renderWithIntl(wrap(<AdminPageHeader index="01" title="Tableau" />));
    expect(adminHeaderHtml).toContain("Maya &amp; Leo");
  });

  it("ProgrammeViewer affiche les lieux/adresses YAML et masque À confirmer quand confirmed=true", () => {
    const html = renderWithIntl(wrap(<ProgrammeViewer days={customWedding.days} />));
    expect(html).toContain("Cérémonie coutumière");
    expect(html).toContain("Quartier Bastos · Avenue du Lac");
    expect(html).toContain("Ndop royal");
    expect(html).toContain("Palais des Congrès · Colline Nkolnyada");
    // Le jour 2 est non confirmé, donc "À confirmer" doit apparaître une seule fois (pas 3 fois)
    const pendingMatches = html.match(/À confirmer/g) ?? [];
    expect(pendingMatches).toHaveLength(1);
  });

  it("WhoIsWhoGame, RsvpForm, RsvpSuccess et ScannerPanel utilisent les YAML personnalisés", () => {
    const whoHtml = renderWithIntl(
      wrap(
        <WhoIsWhoGame
          prompts={[
            { id: "morning-person", prompt: "Qui se lève avant le soleil ?" },
            { id: "chef-2027", prompt: "Qui prépare le ndolé ?" },
          ]}
        />,
      ),
    );
    expect(whoHtml).toContain("Qui se lève avant le soleil ?");
    expect(whoHtml).toContain("Question 1/2");
    expect(whoHtml).toContain("Maya");
    expect(whoHtml).toContain("Leo");

    const formHtml = renderWithIntl(wrap(<RsvpForm whoPromptIds={["morning-person", "chef-2027"]} />));
    expect(formHtml).toContain("Coutume");
    expect(formHtml).toContain("Civile");
    expect(formHtml).toContain("Grande fête");

    const successHtml = renderWithIntl(
      wrap(
        <RsvpSuccess
          whoTotal={2}
          summary={{
            firstName: "Awa",
            lastName: "Ndi",
            partySize: 2,
            days: [1, 3],
            phone: "+237699000000",
            needsVisaLetter: false,
            hasQuiz: true,
            quizScore: 5,
            quizTotal: 5,
            whoCount: 2,
          }}
        />,
      ),
    );
    expect(successHtml).toContain("Coutume");
    expect(successHtml).toContain("Grande fête");
    expect(successHtml).toContain("2/2");

    const scanHtml = renderWithIntl(wrap(<ScannerPanel />));
    expect(scanHtml).toContain("Coutume");
    expect(scanHtml).toContain("Grande fête");
  });

  it("ClueProvider, ClueBoard, ClueCounter et HiddenClue reflètent clues.yaml", () => {
    const boardHtml = renderWithIntl(wrap(<ClueBoard />));
    expect(boardHtml).toContain("0/2 indices");

    const counterHtml = renderWithIntl(wrap(<ClueCounter />));
    expect(counterHtml).toContain("0/2 indices");

    const clueHtml = renderWithIntl(wrap(<HiddenClue id="home" />));
    expect(clueHtml).toContain("À découvrir");
    // Un id absent du YAML personnalisé n'est pas affiché
    const absentHtml = renderWithIntl(wrap(<HiddenClue id="credits" />));
    expect(absentHtml).toBe("");
  });

  it("GuestList affiche les libellés YAML, les prénoms et jours personnalisés et gère les anciennes clés", () => {
    const html = renderWithIntl(
      <GuestList
        couple={customWedding.couple}
        days={customWedding.days}
        whoPrompts={[{ id: "morning-person", prompt: "Lève-tôt ?" }]}
        guests={[
          {
            id: "g1",
            firstName: "Awa",
            lastName: "Ndi",
            phone: "+237699000000",
            email: null,
            partySize: 2,
            needsVisaLetter: false,
            dietary: null,
            message: null,
            gameAnswers: {
              whoIsWho: { "morning-person": "first", legacyKey: "second" },
            },
            status: "approved",
            days: [3],
            createdAt: "2026-12-20T00:00:00Z",
          },
        ]}
      />,
    );
    expect(html).toContain("Grande fête");
    expect(html).toContain("Lève-tôt ?");
    expect(html).toContain("Maya");
    expect(html).toContain("legacyKey");
    expect(html).toContain("Leo");
  });
});
