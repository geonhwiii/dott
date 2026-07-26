import type { ReactNode, RefObject } from 'react';
import { EditorSelection, type Extension } from '@codemirror/state';
import { type EditorView, keymap } from '@codemirror/view';
import { Bold } from 'reicon-react/icons/Bold';
import { Italic } from 'reicon-react/icons/Italic';
import { List } from 'reicon-react/icons/List';
import { Link } from 'reicon-react/icons/Link';
import { Heading1 } from 'lucide-react';
import { useT } from '@/renderer/shared/i18n';
import { Button } from '@/renderer/shared/ui/button';

function wrapSelection(view: EditorView, marker: string): boolean {
  view.dispatch(
    view.state.changeByRange((range) => {
      if (range.empty) {
        const cursor = range.from + marker.length;
        return {
          changes: { from: range.from, insert: marker + marker },
          range: EditorSelection.cursor(cursor),
        };
      }
      return {
        changes: [
          { from: range.from, insert: marker },
          { from: range.to, insert: marker },
        ],
        range: EditorSelection.range(range.from + marker.length, range.to + marker.length),
      };
    }),
  );
  view.focus();
  return true;
}

function toggleLinePrefix(view: EditorView, prefix: string): boolean {
  const { state } = view;
  const line = state.doc.lineAt(state.selection.main.from);
  const hasPrefix = line.text.startsWith(prefix);
  view.dispatch({
    changes: hasPrefix
      ? { from: line.from, to: line.from + prefix.length, insert: '' }
      : { from: line.from, insert: prefix },
  });
  view.focus();
  return true;
}

export function insertLink(view: EditorView, placeholder: string): boolean {
  view.dispatch(
    view.state.changeByRange((range) => {
      const selected = view.state.sliceDoc(range.from, range.to);
      const label = selected || placeholder;
      const insert = `[${label}](url)`;
      const urlStart = range.from + label.length + 3;
      return {
        changes: { from: range.from, to: range.to, insert },
        range: EditorSelection.range(urlStart, urlStart + 3),
      };
    }),
  );
  view.focus();
  return true;
}

export const boldCommand = (view: EditorView) => wrapSelection(view, '**');
export const italicCommand = (view: EditorView) => wrapSelection(view, '*');
export const headingCommand = (view: EditorView) => toggleLinePrefix(view, '# ');
export const listCommand = (view: EditorView) => toggleLinePrefix(view, '- ');

export const notesKeymap: Extension = keymap.of([
  { key: 'Mod-b', run: boldCommand },
  { key: 'Mod-i', run: italicCommand },
]);

/** Mod-s로 디바운스를 기다리지 않고 즉시 저장한다. */
export function saveKeymap(onSave: () => void): Extension {
  return keymap.of([
    {
      key: 'Mod-s',
      run: () => {
        onSave();
        return true;
      },
    },
  ]);
}

interface NotesToolbarProps {
  viewRef: RefObject<EditorView | null>;
  status?: ReactNode;
}

export function NotesToolbar({ viewRef, status }: NotesToolbarProps) {
  const t = useT();

  const run = (command: (view: EditorView) => boolean) => {
    const view = viewRef.current;
    if (!view) return;
    command(view);
  };

  return (
    <div className="mb-2 flex items-center gap-0.5">
      <Button variant="ghost" size="icon-sm" onClick={() => run(boldCommand)}>
        <Bold />
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={() => run(italicCommand)}>
        <Italic />
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={() => run(headingCommand)}>
        <Heading1 />
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={() => run(listCommand)}>
        <List />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => run((view) => insertLink(view, t('notes.linkText')))}
      >
        <Link />
      </Button>
      {status && (
        <span className="ml-auto text-xs tabular-nums text-muted-foreground">{status}</span>
      )}
    </div>
  );
}
