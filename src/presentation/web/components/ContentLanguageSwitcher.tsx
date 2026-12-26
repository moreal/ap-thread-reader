import { For, Show } from "solid-js";
import { useI18n } from "@/presentation/web/context/I18nContext";

export interface ContentLanguageSwitcherProps {
  availableLanguages: string[];
  currentLanguage?: string;
  onLanguageChange: (lang: string) => void;
}

/**
 * 콘텐츠 언어 선택 pill 버튼 컴포넌트.
 * 사용 가능한 언어가 2개 이상일 때만 렌더링됩니다.
 */
export function ContentLanguageSwitcher(props: ContentLanguageSwitcherProps) {
  const i18n = useI18n();

  return (
    <Show when={props.availableLanguages.length > 1}>
      <div class="content-language-switcher">
        <span class="content-language-label">{i18n._("Content Language")}</span>
        <div class="content-language-buttons">
          <For each={props.availableLanguages}>
            {(lang) => (
              <button
                type="button"
                class={[
                  "content-language-btn",
                  { "content-language-btn--active": props.currentLanguage === lang },
                ]}
                onClick={() => props.onLanguageChange(lang)}
                aria-pressed={props.currentLanguage === lang ? "true" : "false"}
              >
                {lang}
              </button>
            )}
          </For>
        </div>
      </div>
    </Show>
  );
}
