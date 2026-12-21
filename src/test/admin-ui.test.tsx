import { describe, expect, it, vi } from "vitest";
import { ManualEntry } from "@/features/access-control/ui/manual-entry";
import { ScanResultCard } from "@/features/access-control/ui/scan-result-card";
import { AdminNavLinks } from "@/features/admin-shell/ui/admin-nav-links";
import { AdminPageHeader } from "@/features/admin-shell/ui/admin-page-header";
import { AdminAlbumManager } from "@/features/album/ui/admin-album-manager";
import { GuestList } from "@/features/guests/ui/guest-list";
import { ReviewButtons } from "@/features/guests/ui/review-buttons";
import { StatsGrid } from "@/features/guests/ui/stats-grid";
import { StatusBadge } from "@/features/guests/ui/status-badge";
import { InvitationRow } from "@/features/invitations/ui/invitation-row";
import { TableCard } from "@/features/seating/ui/table-card";
import { LoginForm } from "@/features/staff/ui/login-form";
import NotFound from "@/app/[locale]/not-found";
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
  usePathname: () => "/admin/reponses",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  redirect: vi.fn(),
  getPathname: ({ href }: { href: string }) => href,
}));

vi.mock("@/features/guests/actions/review-guest-action", () => ({
  reviewGuestAction: vi.fn(),
}));
vi.mock("@/features/invitations/actions/invitation-actions", () => ({
  issueInvitationAction: vi.fn(),
  revokeInvitationAction: vi.fn(),
}));
vi.mock("@/features/album/actions/album-actions", () => ({
  uploadAdminPhotoAction: vi.fn(),
  togglePhotoVisibilityAction: vi.fn(),
  deletePhotoAction: vi.fn(),
}));
vi.mock("@/features/staff/actions/sign-in-action", () => ({
  signInAction: vi.fn(),
}));

describe("UI/UX — console admin Lonside Studio, scan et 404", () => {
  it("AdminNavLinks marque l'onglet actif avec aria-current=page", () => {
    const html = renderWithIntl(<AdminNavLinks />);
    expect(html).toContain('href="/admin/reponses"');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain("rounded-full");
  });

  it("AdminPageHeader affiche l'index mono et les prénoms Peter & Cindy", () => {
    const html = renderWithIntl(<AdminPageHeader index="02" title="Réponses" />);
    expect(html).toContain("02");
    expect(html).toContain("Peter &amp; Cindy");
    expect(html).toContain("Réponses");
  });

  it("StatsGrid affiche les 4 KPI avec la carte sombre Arrivées", () => {
    const html = renderWithIntl(
      <StatsGrid
        stats={{
          pending: { replies: 3, people: 5 },
          approved: { replies: 10, people: 18 },
          declined: { replies: 1, people: 2 },
        }}
        arrivals={7}
      />,
    );
    expect(html).toContain("bg-midnight");
    expect(html).toContain("rounded-[24px]");
    expect(html).toContain("18");
    expect(html).toContain("7");
  });

  it("StatusBadge distingue pending, approved et declined", () => {
    expect(renderWithIntl(<StatusBadge status="pending" />)).toContain("bg-champagne");
    expect(renderWithIntl(<StatusBadge status="approved" />)).toContain("bg-ndop-soft");
    expect(renderWithIntl(<StatusBadge status="declined" />)).toContain("bg-ecru");
  });

  it("GuestList gère l'état vide et affiche jours, score quiz et pronostics dépliables", () => {
    expect(renderWithIntl(<GuestList guests={[]} />)).toContain("Aucune réponse");

    const html = renderWithIntl(
      <GuestList
        guests={[
          {
            id: "g1",
            firstName: "Awa",
            lastName: "Ndi",
            phone: "+237699000000",
            email: null,
            partySize: 2,
            needsVisaLetter: true,
            dietary: null,
            message: "Très hâte !",
            gameAnswers: {
              quiz: { score: 6, total: 7 },
              whoIsWho: { firstMove: "first", cooksBest: "both" },
            },
            status: "pending",
            days: [1, 3],
            createdAt: "2026-12-20T00:00:00Z",
          },
        ]}
      />,
    );
    expect(html).toContain("Awa Ndi");
    expect(html).toContain("La dot");
    expect(html).toContain("Église et soirée");
    expect(html).not.toContain("Jour 1");
    expect(html).toContain("Quiz 6/7");
    expect(html).toContain("<details");
    expect(html).toContain("Qui des deux ? (2)");
    expect(html).toContain("Valider");
    expect(html).toContain("Décliner");
  });

  it("ReviewButtons expose des boutons pilules accessibles", () => {
    const html = renderWithIntl(<ReviewButtons guestId="g1" />);
    expect(html).toContain('value="approved"');
    expect(html).toContain('value="declined"');
    expect(html).toContain("min-h-10");
  });

  it("TableCard affiche la jauge d'occupation et les places numérotées", () => {
    const html = renderWithIntl(
      <TableCard
        table={{ id: "t1", dayId: 3, label: "Dschang", capacity: 4 }}
        seated={[{ seat: 1, name: "Awa Ndi" }]}
      />,
    );
    expect(html).toContain("Dschang");
    expect(html).toContain("1/4");
    expect(html).toContain("width:25%");
    expect(html).toContain("Awa Ndi");
    expect(html).toContain("rounded-[24px]");
  });

  it("InvitationRow bloque sans place et affiche WhatsApp/Révoquer sinon", () => {
    const blockedHtml = renderWithIntl(
      <InvitationRow
        guest={{ id: "g1", name: "Awa", phone: "+237699000000" }}
        dayId={3}
        dayLabel="Église et soirée"
        seatLabel={null}
        needsSeat
        invitation={null}
      />,
    );
    expect(blockedHtml).toContain("disabled");

    const readyHtml = renderWithIntl(
      <InvitationRow
        guest={{ id: "g1", name: "Awa", phone: "+237699000000" }}
        dayId={3}
        dayLabel="Église et soirée"
        seatLabel="Table Dschang · Place 1"
        needsSeat
        invitation={{ id: "inv1", url: "https://example.com/invitation/tok" }}
      />,
    );
    expect(readyHtml).toContain("https://wa.me/237699000000");
    expect(readyHtml).toContain("text-terre");
  });

  it("AdminAlbumManager affiche les photos avec pastilles de visibilité et suppression danger", () => {
    expect(renderWithIntl(<AdminAlbumManager photos={[]} />)).toContain("album est vide");

    const html = renderWithIntl(
      <AdminAlbumManager
        photos={[
          {
            id: "p1",
            storagePath: "couple/a.jpg",
            url: "https://example.com/a.jpg",
            title: "Coucher de soleil",
            uploadedByName: "Peter",
            category: "couple",
            visible: true,
            source: "admin",
            createdAt: "2026-12-20T00:00:00Z",
          },
        ]}
      />,
    );
    expect(html).toContain("Coucher de soleil");
    expect(html).toContain("bg-sage");
    expect(html).toContain("text-terre");
    expect(html).toContain("rounded-[24px]");
  });

  it("ScanResultCard distingue nettement accès accordé (bg-sage) et refus (bg-terre)", () => {
    const okHtml = renderWithIntl(
      <ScanResultCard
        result={{ kind: "ok", guestName: "Awa Ndi", tableLabel: "Dschang", seatNumber: 4, partySize: 2, offline: false }}
        onNext={() => {}}
      />,
    );
    expect(okHtml).toContain("bg-sage");
    expect(okHtml).not.toContain("bg-terre");
    expect(okHtml).toContain("Awa Ndi");
    expect(okHtml).toContain("rounded-[24px]");

    const failHtml = renderWithIntl(
      <ScanResultCard
        result={{ kind: "duplicate", guestName: "Awa Ndi", partySize: null, tableLabel: null, seatNumber: null, offline: true }}
        onNext={() => {}}
      />,
    );
    expect(failHtml).toContain("bg-terre");
    expect(failHtml).not.toContain("bg-sage");
  });

  it("ManualEntry, LoginForm et NotFound respectent la charte unifiée", () => {
    const manualHtml = renderWithIntl(<ManualEntry onSubmit={() => {}} />);
    expect(manualHtml).toContain('for="manual-code"');
    expect(manualHtml).toContain("rounded-2xl");

    const loginHtml = renderWithIntl(<LoginForm next="admin" />);
    expect(loginHtml).toContain('type="email"');
    expect(loginHtml).toContain('type="password"');
    expect(loginHtml).toContain("rounded-2xl");

    const notFoundHtml = renderWithIntl(<NotFound />);
    expect(notFoundHtml).toContain("bg-midnight");
    expect(notFoundHtml).toContain("text-paper");
    expect(notFoundHtml).not.toContain("text-snow");
  });
});
