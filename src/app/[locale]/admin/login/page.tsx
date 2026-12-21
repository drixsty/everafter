import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { NotConfigured } from "@/features/admin-shell/ui/not-configured";
import { LoginForm } from "@/features/staff/ui/login-form";
import { yamlWeddingSource } from "@/features/wedding/infrastructure/yaml-wedding-source";
import { initLocale } from "@/i18n/init-page";
import { isSupabaseConfigured } from "@/shared/supabase/env";
import { Container } from "@/shared/ui/container";
import { Ligne } from "@/shared/ui/ligne";

interface LoginPageProps {
  readonly searchParams: Promise<{ next?: string }>;
}

async function LoginWithNext({ searchParams }: Pick<LoginPageProps, "searchParams">) {
  const { next } = await searchParams;
  return <LoginForm next={next} />;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const locale = await initLocale();
  const [t, wedding] = await Promise.all([
    getTranslations("admin.login"),
    yamlWeddingSource.load(locale),
  ]);

  return (
    <main className="relative flex min-h-dvh flex-1 items-center overflow-hidden bg-midnight py-16 text-paper">
      {/* Halo subtil backstage studio */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 65% 55% at 18% 20%, rgba(15,61,58,0.18), transparent 65%), radial-gradient(ellipse 55% 45% at 86% 84%, rgba(245,218,191,0.12), transparent 65%)",
        }}
      />

      <Container size="text" className="relative z-10 flex max-w-md flex-col gap-6">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span aria-hidden className="h-2 w-2 rounded-full bg-cobalt" />
            <a
              href={wedding.studio.url}
              target="_blank"
              rel="noopener noreferrer"
              className="signature text-lg tracking-[0.06em] text-paper transition-opacity hover:opacity-80"
            >
              {wedding.studio.name}
            </a>
            <span aria-hidden className="h-3.5 w-px bg-white/20" />
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-paper/65">
              {wedding.couple.initials}
            </span>
          </div>
          <h1 className="title-display text-4xl text-paper sm:text-5xl">{t("title")}</h1>
          <Ligne tone="snow" />
        </div>

        {!isSupabaseConfigured() ? <NotConfigured tone="dark" /> : null}

        <div className="rounded-[24px] bg-paper p-6 text-ink shadow-[0_28px_70px_-24px_rgba(0,0,0,0.55)] ring-1 ring-white/10 sm:p-8">
          <Suspense fallback={<LoginForm />}>
            <LoginWithNext searchParams={searchParams} />
          </Suspense>
        </div>
      </Container>
    </main>
  );
}
