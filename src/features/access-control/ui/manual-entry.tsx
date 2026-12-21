"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/shared/ui/button";

export function ManualEntry({ onSubmit }: { readonly onSubmit: (code: string) => void }) {
  const t = useTranslations("scan");
  const [code, setCode] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (code.trim()) onSubmit(code);
    setCode("");
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <label htmlFor="manual-code" className="text-xs font-semibold text-ink">
        {t("manual")}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="manual-code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          autoComplete="off"
          autoCapitalize="none"
          className="min-h-11 flex-1 rounded-2xl border border-line bg-paper px-4 font-mono text-sm text-ink outline-none transition-colors hover:border-ink/25 focus:border-cobalt focus:ring-2 focus:ring-cobalt/12"
        />
        <Button type="submit" className="min-h-11">
          {t("verify")}
        </Button>
      </div>
    </form>
  );
}
