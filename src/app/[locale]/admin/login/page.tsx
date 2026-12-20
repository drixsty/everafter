import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { LoginForm } from "@/features/staff/ui/login-form";
import { initLocale } from "@/i18n/init-page";
import { Container } from "@/shared/ui/container";
import { Ligne } from "@/shared/ui/ligne";
import { MonoLabel } from "@/shared/ui/mono-label";

interface LoginPageProps {
  readonly searchParams: Promise<{ next?: string }>;
}

async function LoginWithNext({ searchParams }: Pick<LoginPageProps, "searchParams">) {
  const { next } = await searchParams;
  return <LoginForm next={next} />;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  await initLocale();
  const t = await getTranslations("admin.login");

  return (
    <main className="flex flex-1 items-center bg-ink py-20 text-snow">
      <Container size="text" className="flex flex-col gap-8">
        <MonoLabel className="text-[#a1a1aa]">Everafter · Lonside Studio</MonoLabel>
        <h1 className="title-display text-7xl">{t("title")}</h1>
        <Ligne tone="snow" />
        <div className="bg-white p-6 text-ink">
          <Suspense fallback={<LoginForm />}>
            <LoginWithNext searchParams={searchParams} />
          </Suspense>
        </div>
      </Container>
    </main>
  );
}
