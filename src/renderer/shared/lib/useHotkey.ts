import { useEffect, useRef } from 'react';

const IS_MAC = navigator.platform.toLowerCase().includes('mac');

/** macOS는 ⌘, 그 외는 Ctrl. */
export const MOD_LABEL = IS_MAC ? '⌘' : 'Ctrl';

export function shortcutLabel(parts: readonly string[]): string {
  return parts.join(IS_MAC ? '' : '+');
}

interface HotkeyOptions {
  /** ⌘/Ctrl 필요 여부. */
  mod?: boolean;
  shift?: boolean;
  /** 입력란에 타이핑 중일 때도 실행할지. 기본은 실행하지 않는다. */
  allowInInput?: boolean;
  enabled?: boolean;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

/**
 * 창 전역 단축키. key는 대소문자를 구분하지 않고 비교한다(예: 'k', 'Escape').
 */
export function useHotkey(
  key: string,
  handler: () => void,
  { mod = false, shift = false, allowInInput = false, enabled = true }: HotkeyOptions = {},
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== key.toLowerCase()) return;
      if (mod !== (IS_MAC ? event.metaKey : event.ctrlKey)) return;
      if (shift !== event.shiftKey) return;
      if (!allowInInput && isTypingTarget(event.target)) return;

      event.preventDefault();
      handlerRef.current();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [key, mod, shift, allowInInput, enabled]);
}
