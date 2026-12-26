import { createSignal, onSettled, type ParentProps } from "solid-js";
import { I18nProvider } from "./I18nContext";
import { SanitizerProvider } from "./SanitizerContext";
import { noopSanitizer, type SanitizeHtmlFn } from "@/presentation/web/sanitizer";
import { createDOMPurifySanitizer } from "@/presentation/web/sanitizer/domPurify";
import type { SupportedLocale } from "@/i18n";

export type AppProvidersProps = ParentProps<{ locale?: SupportedLocale }>;

const hydrationSanitizer: SanitizeHtmlFn = noopSanitizer;

/**
 * 앱 전체 Provider 조합
 */
export function AppProviders(props: AppProvidersProps) {
  const [sanitizer, setSanitizer] = createSignal<{ sanitize: SanitizeHtmlFn }>({
    sanitize: hydrationSanitizer,
  });

  onSettled(() => {
    setSanitizer({ sanitize: createDOMPurifySanitizer() });
  });

  return (
    <I18nProvider locale={props.locale}>
      <SanitizerProvider sanitizer={sanitizer().sanitize}>{props.children}</SanitizerProvider>
    </I18nProvider>
  );
}
