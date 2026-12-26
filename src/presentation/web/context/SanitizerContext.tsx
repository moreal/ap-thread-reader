import { createContext, useContext, type ParentProps } from "solid-js";
import type { SanitizeHtmlFn } from "@/presentation/web/sanitizer";
import { noopSanitizer } from "@/presentation/web/sanitizer";

const SanitizerContext = createContext<SanitizeHtmlFn>(noopSanitizer);

export type SanitizerProviderProps = ParentProps<{ sanitizer: SanitizeHtmlFn }>;

/**
 * Sanitizer를 Context로 제공합니다.
 */
export function SanitizerProvider(props: SanitizerProviderProps) {
  return (
    <SanitizerContext value={(html) => props.sanitizer(html)}>{props.children}</SanitizerContext>
  );
}

/**
 * Sanitizer를 사용하는 Hook
 */
export function useSanitizerContext(): SanitizeHtmlFn {
  return useContext(SanitizerContext);
}
