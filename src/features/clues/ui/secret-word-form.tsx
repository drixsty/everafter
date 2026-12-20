"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/shared/ui/button";
import { matchesSecret } from "../domain/clue-progress";

type Verdict = "idle" | "right" | "wrong";

export function SecretWordForm() {
  const t = useTranslations("games.clues");
  const [attempt, setAttempt] = useState("");
  const [verdict, setVerdict] = useState<Verdict>("idle");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setVerdict(matchesSecret(attempt, t("secretWord")) ? "right" : "wrong");
  };

  if (verdict === "right") {
    return (
      <div className="flex flex-col gap-3 rounded-[28px] border-2 border-ink bg-sun p-6 text-ink animate-rise">
        <span className="label-mono text-ink">{t("secretRight")}</span>
        <p className="font-serif text-3xl">{t("reward")}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label htmlFor="secret" className="label-mono text-ink">
        {t("secretLabel")}
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="secret"
          value={attempt}
          onChange={(event) => setAttempt(event.target.value)}
          placeholder={t("secretPlaceholder")}
          autoComplete="off"
          className="min-h-12 flex-1 rounded-2xl border-2 border-ink bg-paper px-4 font-display text-2xl uppercase tracking-widest"
        />
        <Button type="submit">{t("secretSubmit")}</Button>
      </div>
      {verdict === "wrong" ? <p className="text-sm text-terre">{t("secretWrong")}</p> : null}
    </form>
  );
}
