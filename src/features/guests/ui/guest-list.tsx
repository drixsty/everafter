import { useTranslations } from "next-intl";
import { couple } from "@/config/wedding";
import { countSavedWhoAnswers } from "@/features/games/domain/game-answers";
import { whoPromptIds, type WhoChoice } from "@/features/games/who-is-who/domain/who-is-who";
import { MonoLabel } from "@/shared/ui/mono-label";
import { fullName, type Guest } from "../domain/guest";
import { ReviewButtons } from "./review-buttons";
import { StatusBadge } from "./status-badge";

export function GuestList({ guests }: { readonly guests: readonly Guest[] }) {
  const t = useTranslations("admin.rsvp");
  const tWho = useTranslations("games.whoIsWho");
  const tCommon = useTranslations("common");

  const choiceLabel = (choice: WhoChoice): string => {
    if (choice === "first") return couple.first;
    if (choice === "second") return couple.second;
    return tWho("both");
  };

  if (guests.length === 0) return <p className="text-muted">{t("empty")}</p>;

  return (
    <ul className="flex flex-col">
      {guests.map((guest) => {
        const whoCount = countSavedWhoAnswers(guest.gameAnswers);
        return (
          <li key={guest.id} className="grid gap-3 border-t border-line py-4 md:grid-cols-[1fr_auto] md:items-center">
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-medium">{fullName(guest)}</span>
                <StatusBadge status={guest.status} />
                {guest.needsVisaLetter ? <MonoLabel className="text-terre">{t("visa")}</MonoLabel> : null}
                {guest.gameAnswers?.quiz ? (
                  <span className="rounded-full bg-ecru px-2.5 py-0.5 text-[10px] font-medium text-ink">
                    {t("quizScore", {
                      score: guest.gameAnswers.quiz.score,
                      total: guest.gameAnswers.quiz.total,
                    })}
                  </span>
                ) : null}
              </div>
              <MonoLabel>
                {guest.partySize} · {guest.days.map((day) => tCommon("day", { number: day })).join(" · ")} · {guest.phone}
              </MonoLabel>
              {guest.message ? <p className="text-sm text-zinc">« {guest.message} »</p> : null}
              {whoCount > 0 && guest.gameAnswers?.whoIsWho ? (
                <details className="mt-1 w-full max-w-xl">
                  <summary className="cursor-pointer text-xs font-medium text-cobalt hover:underline">
                    {t("whoIsWhoCount", { count: whoCount })}
                  </summary>
                  <dl className="mt-2 divide-y divide-line rounded-xl bg-ecru/60 px-3.5 py-1 text-xs">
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
