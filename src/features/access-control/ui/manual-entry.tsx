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
      <label htmlFor="manual-code" className="label-mono text-ink">
        {t("manual")}
      </label>
      <div className="flex gap-2">
        <input
          id="manual-code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          autoComplete="off"
          autoCapitalize="none"
          className="min-h-11 flex-1 border border-line px-3 font-mono"
        />
        <Button type="submit">{t("verify")}</Button>
      </div>
    </form>
  );
}
