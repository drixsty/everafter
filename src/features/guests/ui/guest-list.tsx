import { useTranslations } from "next-intl";
import { couple, weddingDays } from "@/config/wedding";
import { countSavedWhoAnswers } from "@/features/games/domain/game-answers";
import { whoPromptIds, type WhoChoice } from "@/features/games/who-is-who/domain/who-is-who";
import { fullName, type Guest } from "../domain/guest";
import { ReviewButtons } from "./review-buttons";
import { StatusBadge } from "./status-badge";

export function GuestList({ guests }: { readonly guests: readonly Guest[] }) {
  const t = useTranslations("admin.rsvp");
  const tDays = useTranslations("wedding.days");
  const tWho = useTranslations("games.whoIsWho");

  const choiceLabel = (choice: WhoChoice): string => {
    if (choice === "first") return couple.first;
    if (choice === "second") return couple.second;
    return tWho("both");
  };

  if (guests.length === 0) {
    return (
      <p className="rounded-[24px] border border-dashed border-line bg-ecru/40 px-5 py-8 text-center text-sm text-muted">
        {t("empty")}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line">
      {guests.map((guest) => {
        const whoCount = countSavedWhoAnswers(guest.gameAnswers);
        return (
          <li
            key={guest.id}
            className="grid gap-3 py-4 first:pt-1 last:pb-1 md:grid-cols-[1fr_auto] md:items-center"
          >
            <div className="flex min-w-0 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-ink sm:text-[15px]">{fullName(guest)}</span>
                <StatusBadge status={guest.status} />
                {guest.needsVisaLetter ? (
                  <span className="rounded-full bg-terre/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-terre">
                    {t("visa")}
                  </span>
                ) : null}
                {guest.gameAnswers?.quiz ? (
                  <span className="rounded-full bg-ecru px-2.5 py-0.5 text-[10px] font-medium text-ink">
                    {t("quizScore", {
                      score: guest.gameAnswers.quiz.score,
                      total: guest.gameAnswers.quiz.total,
                    })}
                  </span>
                ) : null}
              </div>

              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                {guest.partySize} ·{" "}
                {guest.days
                  .map((dayId) => {
                    const code = weddingDays.find((d) => d.id === dayId)?.code;
                    return code ? tDays(code) : null;
                  })
                  .filter(Boolean)
                  .join(" · ")}{" "}
                · {guest.phone}
              </p>

              {guest.message ? (
                <p className="max-w-2xl text-xs leading-relaxed text-zinc sm:text-sm">
                  « {guest.message} »
                </p>
              ) : null}

              {whoCount > 0 && guest.gameAnswers?.whoIsWho ? (
                <details className="mt-1 w-full max-w-xl">
                  <summary className="cursor-pointer text-xs font-medium text-cobalt hover:underline">
                    {t("whoIsWhoCount", { count: whoCount })}
                  </summary>
                  <dl className="mt-2 divide-y divide-line rounded-2xl bg-ecru/70 px-4 py-1 text-xs">
                    {whoPromptIds.map((id) => {
                      const pick = guest.gameAnswers?.whoIsWho?.[id];
                      if (!pick) return null;
                      return (
                        <div key={id} className="flex items-center justify-between gap-4 py-1.5">
                          <dt className="text-zinc">{tWho(`prompts.${id}`)}</dt>
                          <dd className="shrink-0 font-semibold text-ink">{choiceLabel(pick)}</dd>
                        </div>
                      );
                    })}
                  </dl>
                </details>
              ) : null}
            </div>
            {guest.status === "pending" ? <ReviewButtons guestId={guest.id} /> : null}
          </li>
        );
      })}
    </ul>
  );
}
