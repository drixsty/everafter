import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/shared/ui/button";
import { Ligne } from "@/shared/ui/ligne";

export default function NotFound() {
  const t = useTranslations("errors");
  return (
    <main className="relative flex min-h-dvh flex-1 flex-col justify-center overflow-hidden bg-midnight px-[8vw] py-24 text-paper">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60% 50% at 15% 22%, rgba(39,85,230,0.16), transparent 65%)",
        }}
      />
      <div className="relative z-10 flex max-w-xl flex-col gap-5">
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/8 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/75 ring-1 ring-white/15">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
          <span>404 · Everafter</span>
        </span>
        <h1 className="title-display text-5xl text-paper sm:text-7xl">{t("notFoundTitle")}</h1>
        <Ligne tone="snow" className="opacity-35" />
        <p className="max-w-md text-sm leading-relaxed text-paper/70 sm:text-base">{t("notFoundBody")}</p>
        <Link href="/" className={buttonClasses("outline-light", "mt-2 self-start")}>
          {t("home")}
        </Link>
      </div>
    </main>
  );
}
