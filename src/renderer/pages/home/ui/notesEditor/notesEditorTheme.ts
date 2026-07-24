import { EditorView } from '@codemirror/view';

export const notesEditorTheme = EditorView.theme({
  '&': {
    backgroundColor: 'transparent',
    color: 'var(--foreground)',
  },
  '&.cm-editor': {
    outline: 'none',
    border: 'none',
    backgroundColor: 'transparent',
  },
  '&.cm-editor.cm-focused': {
    outline: 'none',
    border: 'none',
  },
  '.cm-scroller': {
    fontFamily: 'var(--font-sans)',
    lineHeight: '1.75',
    fontSize: '16px',
  },
  '.cm-content': {
    padding: 0,
    caretColor: 'var(--primary)',
  },
  '.cm-cursor, .cm-dropCursor': {
    borderLeftColor: 'var(--primary)',
    borderLeftWidth: '2px',
  },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': {
    backgroundColor: 'color-mix(in oklch, var(--primary), transparent 75%)',
  },
  '.cm-gutters': {
    display: 'none',
  },
  '.cm-placeholder': {
    color: 'var(--muted-foreground)',
  },
  '.cm-md-mark': {
    color: 'var(--muted-foreground)',
    fontSize: '0.85em',
  },
  '.cm-md-h1': {
    fontSize: '1.6em',
    fontWeight: '700',
    lineHeight: '1.4',
  },
  '.cm-md-h2': {
    fontSize: '1.4em',
    fontWeight: '700',
    lineHeight: '1.4',
  },
  '.cm-md-h3': {
    fontSize: '1.2em',
    fontWeight: '600',
    lineHeight: '1.4',
  },
  '.cm-md-h4, .cm-md-h5, .cm-md-h6': {
    fontSize: '1.05em',
    fontWeight: '600',
  },
  '.cm-md-strong': {
    fontWeight: '700',
  },
  '.cm-md-em': {
    fontStyle: 'italic',
  },
  '.cm-md-quote': {
    color: 'var(--muted-foreground)',
    fontStyle: 'italic',
  },
  '.cm-md-code': {
    fontFamily: 'ui-monospace, monospace',
    fontSize: '0.9em',
    backgroundColor: 'var(--muted)',
    borderRadius: '4px',
  },
  '.cm-md-link': {
    color: 'var(--primary)',
  },
});
