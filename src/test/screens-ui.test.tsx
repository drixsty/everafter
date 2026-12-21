import { describe, expect, it, vi } from "vitest";
import { weddingDays } from "@/config/wedding";
import { LoadingFrame } from "@/features/admin-shell/ui/loading-frame";
import { GuestUploadForm } from "@/features/album/ui/guest-upload-form";
import { PhotoAlbum } from "@/features/album/ui/photo-album";
import { ClueBoard } from "@/features/clues/ui/clue-board";
import { ClueCounter } from "@/features/clues/ui/clue-counter";
import { ClueProvider } from "@/features/clues/ui/clue-provider";
import { QuizGame } from "@/features/games/quiz/ui/quiz-game";
import { GamesTabs } from "@/features/games/ui/games-tabs";
import { WhoIsWhoGame } from "@/features/games/who-is-who/ui/who-is-who-game";
import { FolderDeck } from "@/features/home/ui/folder-deck";
import { InfosTabs } from "@/features/infos/ui/infos-tabs";
import { JourneyProvider } from "@/features/journey/ui/journey-provider";
import { NextScene } from "@/features/journey/ui/next-scene";
import { SceneMenu } from "@/features/journey/ui/scene-menu";
import { RsvpDrawerProvider } from "@/features/rsvp/ui/rsvp-drawer";
import { RsvpForm } from "@/features/rsvp/ui/rsvp-form";
import { AddTableForm } from "@/features/seating/ui/add-table-form";
import { AssignSeatForm } from "@/features/seating/ui/assign-seat-form";
import { StoryViewer } from "@/features/story/ui/story-viewer";
import { ProgrammeViewer } from "@/features/wedding/ui/programme-viewer";
import { renderWithIntl } from "@/test/render-ui";

let mockPathname = "/histoire";

vi.mock("next/image", () => ({
  default: ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} />
  ),
}));

vi.mock("@/i18n/navigation", () => ({
  Link: ({
    href,
    children,
    transitionTypes: _tt,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    transitionTypes?: string[];
  }) => {
    void _tt;
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  },
  usePathname: () => mockPathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  redirect: vi.fn(),
  getPathname: ({ href }: { href: string }) => href,
}));

vi.mock("@/features/rsvp/actions/submit-rsvp-action", () => ({
  submitRsvpAction: vi.fn(),
}));
vi.mock("@/features/album/actions/album-actions", () => ({
  uploadGuestPhotoAction: vi.fn(),
}));
vi.mock("@/features/seating/actions/seating-actions", () => ({
  createTableAction: vi.fn(),
  assignSeatAction: vi.fn(),
}));

const wrapProviders = (ui: React.ReactElement) => (
  <JourneyProvider>
    <ClueProvider>
      <RsvpDrawerProvider>{ui}</RsvpDrawerProvider>
    </ClueProvider>
  </JourneyProvider>
);

describe("UI/UX — écrans complets public & admin", () => {
  it("FolderDeck affiche le dossier, les 4 cartes, Peter & Cindy et le bouton RSVP cobalt", () => {
    const html = renderWithIntl(wrapProviders(<FolderDeck />));
    expect(html).toContain("P·C");
    expect(html).toContain("Peter");
    expect(html).toContain("Cindy");
    expect(html).toContain("save-the-date.mp4");
    expect(html).toContain("Notre histoire");
    expect(html).toContain("Programme");
    expect(html).toContain("Album photo");
    expect(html).toContain("Infos");
    expect(html).toContain("Confirmer ma présence");
    expect(html).toContain("bg-cobalt");
    expect(html).toContain('aria-haspopup="dialog"');
  });

  it("StoryViewer rend les 4 chapitres et les timelines mobile/desktop", () => {
    const html = renderWithIntl(<StoryViewer />);
    expect(html).toContain("La rencontre");
    expect(html).toContain("Nos premiers pas");
    expect(html).toContain("Demande");
    expect(html).toContain("Le grand rendez-vous");
    expect(html).toContain('aria-current="step"');
  });

  it("ProgrammeViewer rend l'éventail plein bord mobile avec object-top et RSVP cobalt", () => {
    const html = renderWithIntl(wrapProviders(<ProgrammeViewer days={weddingDays} />));
    expect(html).toContain("La dot");
    expect(html).toContain("Le mariage civil");
    expect(html).toContain("-mx-5");
    expect(html).toContain("object-top");
    expect(html).toContain("Confirmer ma présence");
    expect(html).not.toContain("Ajouter au calendrier");
  });

  it("PhotoAlbum rend les 4 dossiers thématiques et le bouton de dépôt", () => {
    const html = renderWithIntl(<PhotoAlbum photos={[]} />);
    expect(html).toContain("Le couple");
    expect(html).toContain("Traditions");
    expect(html).toContain("Détails");
    expect(html).toContain("Invités");
    expect(html).toContain("Déposer des photos");
  });

  it("GuestUploadForm rend le dropzone, les radios rounded-full et les champs rounded-2xl", () => {
    const html = renderWithIntl(<GuestUploadForm onClose={() => {}} defaultCategory="couple" />);
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('role="radio"');
    expect(html).toContain("rounded-full");
    expect(html).toContain("rounded-2xl");
  });

  it("InfosTabs affiche les 3 onglets sur une ligne mobile et l'accordéon FAQ", () => {
    const html = renderWithIntl(wrapProviders(<InfosTabs />));
    expect(html).toContain("grid-cols-3");
    expect(html).toContain("Pratique &amp; FAQ");
    expect(html).toContain("Voyage &amp; visa");
    expect(html).toContain("Traditions");
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain("aria-controls=");
  });

  it("GamesTabs, ClueBoard et ClueCounter respectent le layout mobile compact", () => {
    const html = renderWithIntl(
      wrapProviders(
        <GamesTabs
          clues={<ClueBoard />}
          quiz={
            <QuizGame
              questions={[
                {
                  id: "q1",
                  correctIndex: 2,
                  prompt: "Combien de jours ?",
                  options: ["Un", "Deux", "Trois", "Quatre"],
                  explanation: "Trois jours.",
                },
              ]}
            />
          }
          whoIsWho={<WhoIsWhoGame />}
        />,
      ),
    );
    expect(html).toContain("grid-cols-3");
    expect(html).toContain("Indices");
    expect(html).toContain("Qui ?");
    expect(html).toContain("grid-cols-4");

    const counterHtml = renderWithIntl(wrapProviders(<ClueCounter />));
    expect(counterHtml).toContain("rounded-full");
  });

  it("QuizGame démarre directement sur Q1 en grille 2×2 et WhoIsWhoGame en rounded-full", () => {
    const quizHtml = renderWithIntl(
      wrapProviders(
        <QuizGame
          questions={[
            {
              id: "days",
              correctIndex: 2,
              prompt: "Combien de jours dure le mariage ?",
              options: ["Un", "Deux", "Trois", "Quatre"],
              explanation: "Trois jours.",
            },
          ]}
        />,
      ),
    );
    expect(quizHtml).toContain("Combien de jours dure le mariage ?");
    expect(quizHtml).toContain("grid-cols-2");
    expect(quizHtml).toContain("rounded-full");
    expect(quizHtml).not.toContain("Lancer le quiz");

    const whoHtml = renderWithIntl(wrapProviders(<WhoIsWhoGame />));
    expect(whoHtml).toContain("Peter");
    expect(whoHtml).toContain("Cindy");
    expect(whoHtml).toContain("Les deux");
    expect(whoHtml).toContain("rounded-full");
  });

  it("SceneMenu se masque sur / et affiche 5 chapitres sans timecode ni FR/EN ailleurs", () => {
    mockPathname = "/";
    expect(renderWithIntl(wrapProviders(<SceneMenu />))).toBe("");

    mockPathname = "/programme";
    const html = renderWithIntl(wrapProviders(<SceneMenu />));
    expect(html).toContain("grid-cols-5");
    expect(html).toContain("Histoire");
    expect(html).toContain("Jeux");
    expect(html).toContain("Confirmer ma présence");
    expect(html).toContain('view-transition-name:scene-header');
    expect(html).not.toContain("11:00");
    expect(html).not.toContain("rounded-lg");
  });

  it("NextScene est compact sur une ligne et affiche RSVP cobalt en fin de parcours", () => {
    const midHtml = renderWithIntl(wrapProviders(<NextScene current="histoire" />));
    expect(midHtml).toContain("Programme");
    expect(midHtml).toContain("Poursuivre");
    expect(midHtml).toContain("rounded-[24px]");

    const endHtml = renderWithIntl(wrapProviders(<NextScene current="jeux" />));
    expect(endHtml).toContain("Accueil");
    expect(endHtml).toContain("Confirmer ma présence");
    expect(endHtml).toContain("bg-cobalt");
  });

  it("RsvpForm affiche les 3 jours sans Jour 1/2/3 et un textarea fixe", () => {
    const html = renderWithIntl(<RsvpForm />);
    expect(html).toContain("La dot");
    expect(html).toContain("Mairie");
    expect(html).toContain("Église et soirée");
    expect(html).not.toContain("Jour 1");
    expect(html).toContain("<textarea");
    expect(html).toContain("resize-none");
  });

  it("Formulaires seating et LoadingFrame respectent la charte Blobs", () => {
    const addHtml = renderWithIntl(<AddTableForm dayId={3} />);
    expect(addHtml).toContain("rounded-2xl");
    expect(addHtml).toContain("rounded-full");

    const assignHtml = renderWithIntl(
      <AssignSeatForm
        dayId={3}
        tables={[{ id: "t1", dayId: 3, label: "Dschang", capacity: 8 }]}
        guests={[{ id: "g1", name: "Awa Ndi" }]}
      />,
    );
    expect(assignHtml).toContain("Dschang");
    expect(assignHtml).toContain("Awa Ndi");
    expect(assignHtml).toContain("rounded-2xl");

    expect(renderWithIntl(<LoadingFrame />)).toContain("animate-pulse");
  });
});
