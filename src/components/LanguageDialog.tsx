"use client";

import type { Lang } from "@/lib/i18n";
import Button from "./Button";
import Modal from "./Modal";

interface LanguageDialogProps {
  onChoose: (lang: Lang) => void;
}

/** Shown on the first visit only. Both languages are visible because none is chosen yet. */
export default function LanguageDialog({ onChoose }: LanguageDialogProps) {
  return (
    <Modal title="Choose your language / Выберите язык" onClose={() => onChoose("en")}>
      <p className="mt-2 text-ink-2">Would you like to continue in English?</p>
      <p lang="ru" className="text-ink-2">
        Хотите продолжить на русском?
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Button onClick={() => onChoose("en")}>English</Button>
        <Button lang="ru" onClick={() => onChoose("ru")}>
          Русский
        </Button>
      </div>
    </Modal>
  );
}
