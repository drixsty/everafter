import { describe, expect, it, vi } from "vitest";
import { QuizOption } from "@/features/games/quiz/ui/quiz-option";
import { RsvpSuccess } from "@/features/rsvp/ui/rsvp-success";
import { PhotoDropzone } from "@/features/album/ui/photo-dropzone";
import { Countdown } from "@/features/wedding/ui/countdown";
import { Button, buttonClasses } from "@/shared/ui/button";
import { CheckField } from "@/shared/ui/form/check-field";
import { TextAreaField } from "@/shared/ui/form/text-area-field";
import { TextField } from "@/shared/ui/form/text-field";
import { renderWithIntl } from "@/test/render-ui";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  usePathname: () => "/jeux",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  redirect: vi.fn(),
  getPathname: ({ href }: { href: string }) => href,
}));

describe("UI/UX — composants partagés et publics", () => {
  it("Button expose des variantes sans conflit de couleur et en pilule", () => {
    expect(buttonClasses("ink")).toContain("rounded-full");
    expect(buttonClasses("danger")).toContain("text-terre");
    expect(buttonClasses("danger")).not.toContain("text-ink");
    expect(buttonClasses("outline-light")).toContain("text-paper");
    const html = renderWithIntl(<Button variant="danger">Supprimer</Button>);
    expect(html).toContain('type="button"');
    expect(html).toContain("rounded-full");
  });

  it("TextField et TextAreaField utilisent rounded-2xl et gèrent l'accessibilité d'erreur", () => {
    const inputHtml = renderWithIntl(
      <TextField name="email" label="E-mail" error="Adresse invalide" />,
    );
    expect(inputHtml).toContain('for="email"');
    expect(inputHtml).toContain('aria-invalid="true"');
    expect(inputHtml).toContain('aria-describedby="email-error"');
    expect(inputHtml).toContain("rounded-2xl");

    const areaHtml = renderWithIntl(<TextAreaField name="message" label="Message" />);
    expect(areaHtml).toContain("<textarea");
    expect(areaHtml).toContain("resize-none");
    expect(areaHtml).toContain("rounded-2xl");
  });

  it("CheckField reste sans cadre externe et accessible", () => {
    const html = renderWithIntl(<CheckField id="day-1" label="La dot" />);
    expect(html).toContain('type="checkbox"');
    expect(html).toContain("sr-only");
    expect(html).toContain("La dot");
    expect(html).not.toContain("border-line");
  });

  it("QuizOption respecte rounded-full, min-h-12 et les états visuels", () => {
    const idle = renderWithIntl(
      <QuizOption label="Trois" index={2} state="idle" disabled={false} onPick={() => {}} />,
    );
    expect(idle).toContain("rounded-full");
    expect(idle).toContain("min-h-12");
    expect(idle).toContain("Trois");

    const right = renderWithIntl(
      <QuizOption label="Trois" index={2} state="right" disabled onPick={() => {}} />,
    );
    expect(right).toContain("border-sage");

    const wrong = renderWithIntl(
      <QuizOption label="Un" index={0} state="wrong" disabled onPick={() => {}} />,
    );
    expect(wrong).toContain("border-terre");
    expect(wrong).toContain("line-through");
  });

  it("RsvpSuccess affiche un reçu complet en FR et EN sans préfixe Jour 1/2/3", () => {
    const summary = {
      firstName: "Awa",
      lastName: "Ndi",
      partySize: 2,
      days: [1, 3],
      phone: "+237 6 99 00 00 01",
      needsVisaLetter: true,
      hasQuiz: true,
      quizScore: 6,
      quizTotal: 7,
      whoCount: 8,
    };

    const frHtml = renderWithIntl(<RsvpSuccess summary={summary} onClose={() => {}} />, "fr");
    expect(frHtml).toContain('role="status"');
    expect(frHtml).toContain("Merci Awa.");
    expect(frHtml).toContain("La dot");
    expect(frHtml).toContain("Église et soirée");
    expect(frHtml).not.toContain("Jour 1");
    expect(frHtml).toContain("Quiz : 6/7");
    expect(frHtml).toContain("Qui des deux ? : 8/8");
    expect(frHtml).toContain("rounded-[24px]");

    const enHtml = renderWithIntl(<RsvpSuccess summary={summary} onClose={() => {}} />, "en");
    expect(enHtml).toContain("Thank you, Awa.");
    expect(enHtml).toContain("Dowry");
    expect(enHtml).toContain("Church and party");
  });

  it("Countdown rend une timeline épurée avec role=timer et date formatée", () => {
    const html = renderWithIntl(<Countdown target="2027-04-15T10:00:00+01:00" />);
    expect(html).toContain('role="timer"');
    expect(html).toContain("rounded-[24px]");
    expect(html).toContain("2027");
  });

  it("PhotoDropzone affiche la zone de dépôt et les aperçus avec retrait", () => {
    const emptyHtml = renderWithIntl(
      <PhotoDropzone queue={[]} onAddFiles={() => {}} onRemove={() => {}} />,
    );
    expect(emptyHtml).toContain('multiple=""');
    expect(emptyHtml).toContain("rounded-2xl");

    const fakeFile = new File(["img"], "mariage.jpg", { type: "image/jpeg" });
    const fullHtml = renderWithIntl(
      <PhotoDropzone
        queue={[{ key: "1", file: fakeFile, previewUrl: "blob:demo" }]}
        onAddFiles={() => {}}
        onRemove={() => {}}
      />,
    );
    expect(fullHtml).toContain("1 / 10");
    expect(fullHtml).toContain('aria-label="Retirer la photo"');
  });
});
