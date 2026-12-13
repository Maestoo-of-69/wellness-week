import { useT } from "@/lib/i18n";

export default function Footer() {
  const t = useT();
  return (
    <footer className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-line py-6 text-ink-2">
      <p className="max-w-xl">
        <strong className="text-ink">AVEGA Wellness Week, 2026.</strong> {t.footer.about} {t.footer.photo}
      </p>
      <a
        href="https://github.com/Maestoo-of-69/wellness-week"
        className="inline-flex min-h-11 items-center font-semibold text-brand-ink underline underline-offset-4 hover:decoration-2"
      >
        {t.footer.source}
      </a>
    </footer>
  );
}
