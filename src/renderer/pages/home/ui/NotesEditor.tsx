import { useEffect, useRef } from 'react';
import CodeMirror, { type ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { markdown } from '@codemirror/lang-markdown';
import { EditorView } from '@codemirror/view';
import { meetingApi } from '@/renderer/entities/meeting';
import { markdownDecorations } from './notesEditor/markdownDecorations';
import { notesEditorTheme } from './notesEditor/notesEditorTheme';
import { NotesToolbar, notesKeymap } from './notesEditor/NotesToolbar';

interface NotesEditorProps {
  meetingId: string;
  initialContent: string;
}

const extensions = [
  notesKeymap,
  markdown(),
  markdownDecorations(),
  notesEditorTheme,
  EditorView.lineWrapping,
];

export function NotesEditor({ meetingId, initialContent }: NotesEditorProps) {
  const editorRef = useRef<ReactCodeMirrorRef['view'] | null>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleChange = (value: string) => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      meetingApi.updateNotes(meetingId, value);
    }, 800);
  };

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, []);

  return (
    <div className="mx-auto flex max-w-[680px] flex-col px-4 py-8">
      <NotesToolbar viewRef={editorRef} />
      <CodeMirror
        value={initialContent}
        onChange={handleChange}
        onCreateEditor={(view) => {
          editorRef.current = view;
        }}
        extensions={extensions}
        theme="none"
        basicSetup={{ lineNumbers: false, foldGutter: false, highlightActiveLine: false }}
        placeholder="노트를 입력하세요..."
      />
    </div>
  );
}
