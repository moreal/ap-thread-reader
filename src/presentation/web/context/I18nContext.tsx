import { createContext, createEffect, createSignal, useContext, type ParentProps } from "solid-js";
import type { MessageOptions } from "@lingui/core";
import {
  activateLocale,
  detectLocale,
  i18n,
  onLocaleChange,
  DEFAULT_LOCALE,
  type SupportedLocale,
} from "@/i18n";
// SSR을 위해 기본 locale 메시지를 동기적으로 import
import { messages as enMessages } from "@/i18n/locales/en/messages";

// 서버/클라이언트 모두 동일한 기본 locale로 시작
// Hydration 불일치 방지 - SSR용 메시지 로드
i18n.load(DEFAULT_LOCALE, enMessages);
i18n.activate(DEFAULT_LOCALE);

export interface ReactiveI18n {
  readonly locale: SupportedLocale;
  _: (id: string, values?: Record<string, unknown>, options?: MessageOptions) => string;
}

const I18nContext = createContext<ReactiveI18n>();

export type I18nProviderProps = ParentProps<{ locale?: SupportedLocale }>;

export function I18nProvider(props: I18nProviderProps) {
  const [active, setActive] = createSignal({ i18n });

  const reactiveI18n: ReactiveI18n = {
    get locale() {
      return active().i18n.locale as SupportedLocale;
    },
    _: (id, values, options) => active().i18n._(id, values, options),
  };

  createEffect(
    () => props.locale,
    (locale) => {
      // locale 변경 이벤트 구독
      const unsubscribe = onLocaleChange(() => setActive({ i18n }));

      // Hydration 완료 후 클라이언트 locale로 전환
      void activateLocale(locale ?? detectLocale());

      return unsubscribe;
    },
  );

  return <I18nContext value={reactiveI18n}>{props.children}</I18nContext>;
}

export function useI18n(): ReactiveI18n {
  return useContext(I18nContext);
}
