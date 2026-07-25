import { useCallback, useEffect, useRef, useState } from 'react';
import CodeMirror, { type ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { EditorView } from '@codemirror/view';
import { meetingApi } from '@/renderer/entities/meeting';
import { toast } from '@/renderer/shared/ui/toast';
import { markdownDecorations } from './notesEditor/markdownDecorations';
import { notesEditorTheme } from './notesEditor/notesEditorTheme';
import { NotesToolbar, notesKeymap } from './notesEditor/NotesToolbar';

interface NotesEditorProps {
  meetingId: string;
  initialContent: string;
  onSaved?: (notes: string) => void;
  autoFocus?: boolean;
}

type SaveState = 'idle' | 'saving' | 'saved';

const SAVE_DEBOUNCE_MS = 500;

const extensions = [
  notesKeymap,
  markdown(),
  markdownDecorations(),
  notesEditorTheme,
  EditorView.lineWrapping,
];

function formatSavedAt(date: Date): string {
  return `${date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })} 저장됨`;
}

export function NotesEditor({ meetingId, initialContent, onSaved, autoFocus }: NotesEditorProps) {
  // 마운트 시점 값으로 고정한다. 이 값을 CodeMirror에 넘기는 `value`로 쓰기 때문에,
  // 부모가 리렌더되며 initialContent가 바뀌어도 편집 중인 문서가 통째로 교체되지 않는다.
  // 미팅 전환은 상위의 key={meeting.id} 리마운트로 처리된다.
  const [initialDoc] = useState(() => initialContent);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  const editorRef = useRef<ReactCodeMirrorRef['view'] | null>(null);
  const latestValueRef = useRef(initialContent);
  const savedValueRef = useRef(initialContent);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);
  const onSavedRef = useRef(onSaved);
  onSavedRef.current = onSaved;

  const flush = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }

    const value = latestValueRef.current;
    const previous = savedValueRef.current;
    if (value === previous) return;

    savedValueRef.current = value;
    if (mountedRef.current) setSaveState('saving');

    meetingApi
      .updateNotes(meetingId, value)
      .then(() => {
        // 언마운트 후에 끝나는 경우에도 부모 상태는 반드시 갱신해야 한다.
        // 그러지 않으면 목록에 옛 노트가 남아 다시 열었을 때 되돌아간 것처럼 보인다.
        onSavedRef.current?.(value);
        if (!mountedRef.current) return;
        setSaveState('saved');
        setSavedAt(new Date());
      })
      .catch((error: unknown) => {
        // 실패한 값은 저장된 것으로 치지 않는다 — 다음 입력 때 다시 시도된다.
        savedValueRef.current = previous;
        if (!mountedRef.current) return;
        setSaveState('idle');
        toast.add({
          title: '노트를 저장하지 못했습니다',
          description: error instanceof Error ? error.message : String(error),
          type: 'error',
        });
      });
  }, [meetingId]);

  const handleChange = (value: string) => {
    latestValueRef.current = value;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(flush, SAVE_DEBOUNCE_MS);
  };

  useEffect(() => {
    mountedRef.current = true;
    const handleFlush = () => flush();
    window.addEventListener('blur', handleFlush);
    window.addEventListener('beforeunload', handleFlush);

    return () => {
      window.removeEventListener('blur', handleFlush);
      window.removeEventListener('beforeunload', handleFlush);
      mountedRef.current = false;
      // 디바운스가 걸린 채로 언마운트되면 마지막 입력이 유실되므로 반드시 여기서 flush한다.
      flush();
    };
  }, [flush]);

  return (
    <div className="mx-auto flex max-w-[680px] flex-col px-4 py-8">
      <NotesToolbar
        viewRef={editorRef}
        status={
          saveState === 'saving'
            ? '저장 중…'
            : saveState === 'saved' && savedAt
              ? formatSavedAt(savedAt)
              : null
        }
      />
      <CodeMirror
        value={initialDoc}
        onChange={handleChange}
        onCreateEditor={(view) => {
          editorRef.current = view;
        }}
        extensions={extensions}
        theme="none"
        autoFocus={autoFocus}
        basicSetup={{ lineNumbers: false, foldGutter: false, highlightActiveLine: false }}
        placeholder="노트를 입력하세요..."
      />
    </div>
  );
}
