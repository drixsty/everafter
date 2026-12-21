"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Ligne } from "@/shared/ui/ligne";
import { matchesSecret } from "../domain/clue-progress";
import { useClues } from "./clue-provider";

type Verdict = "idle" | "right" | "wrong";

export function SecretWordForm() {
  const t = useTranslations("games.clues");
  const { secretWord, reward } = useClues();
  const [attempt, setAttempt] = useState("");
  const [verdict, setVerdict] = useState<Verdict>("idle");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setVerdict(matchesSecret(attempt, secretWord ?? t("secretWord")) ? "right" : "wrong");
  };

  if (verdict === "right") {
    return (
      <div className="flex flex-col gap-3 rounded-2xl bg-cobalt p-6 text-paper animate-rise">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-paper/80">
          {t("secretRight")}
        </span>
        <Ligne tone="snow" className="opacity-30" />
        <p className="title-display text-2xl text-paper sm:text-3xl">{reward ?? t("reward")}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
      <label htmlFor="secret" className="label-mono text-ink">
        {t("secretLabel")}
      </label>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input
          id="secret"
          value={attempt}
          onChange={(event) => setAttempt(event.target.value)}
          placeholder={t("secretPlaceholder")}
          autoComplete="off"
          className="min-h-11 flex-1 rounded-2xl border border-line bg-paper px-4 font-mono text-sm uppercase tracking-[0.18em] text-ink outline-none transition-colors hover:border-ink/25 focus:border-cobalt focus:ring-2 focus:ring-cobalt/12"
        />
        <button
          type="submit"
          className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-ink px-6 text-[13px] font-medium text-paper transition-colors hover:bg-cobalt"
        >
          {t("secretSubmit")}
        </button>
      </div>
      {verdict === "wrong" ? <p className="text-xs font-medium text-terre">{t("secretWrong")}</p> : null}
    </form>
  );
}
