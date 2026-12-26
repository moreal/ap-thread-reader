import { For } from "solid-js";
import { activateLocale, SUPPORTED_LOCALES, type SupportedLocale } from "@/i18n";
import { useI18n } from "@/presentation/web/context/I18nContext";

const LOCALE_LABELS: Record<SupportedLocale, string> = {
  en: "English",
  ko: "한국어",
  ja: "日本語",
};

/**
 * 언어 변경 드롭다운 컴포넌트
 */
export function LocaleSwitcher() {
  const i18n = useI18n();

  return (
    <div class="locale-switcher">
      <span class="locale-switcher-label">UI</span>
      <label for="locale-select" class="sr-only">
        Language
      </label>
      <select
        id="locale-select"
        value={i18n.locale}
        onChange={(e) => void activateLocale(e.currentTarget.value as SupportedLocale)}
        class="locale-select"
      >
        <For each={SUPPORTED_LOCALES}>
          {(locale) => <option value={locale}>{LOCALE_LABELS[locale]}</option>}
        </For>
      </select>
    </div>
  );
}
