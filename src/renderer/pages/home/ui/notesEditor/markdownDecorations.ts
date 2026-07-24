import { syntaxTree } from '@codemirror/language';
import {
  Decoration,
  type DecorationSet,
  EditorView,
  ViewPlugin,
  type ViewUpdate,
} from '@codemirror/view';
import { RangeSetBuilder } from '@codemirror/state';

const MARK_NODES = new Set(['HeaderMark', 'EmphasisMark', 'QuoteMark', 'ListMark', 'CodeMark']);

const HEADING_CLASS: Record<string, string> = {
  ATXHeading1: 'cm-md-h1',
  ATXHeading2: 'cm-md-h2',
  ATXHeading3: 'cm-md-h3',
  ATXHeading4: 'cm-md-h4',
  ATXHeading5: 'cm-md-h5',
  ATXHeading6: 'cm-md-h6',
};

function buildDecorations(view: EditorView): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>();

  for (const { from, to } of view.visibleRanges) {
    syntaxTree(view.state).iterate({
      from,
      to,
      enter: (node) => {
        const headingClass = HEADING_CLASS[node.name];
        if (headingClass) {
          builder.add(node.from, node.to, Decoration.mark({ class: headingClass }));
          return;
        }

        if (MARK_NODES.has(node.name)) {
          builder.add(node.from, node.to, Decoration.mark({ class: 'cm-md-mark' }));
          return;
        }

        switch (node.name) {
          case 'StrongEmphasis':
            builder.add(node.from, node.to, Decoration.mark({ class: 'cm-md-strong' }));
            break;
          case 'Emphasis':
            builder.add(node.from, node.to, Decoration.mark({ class: 'cm-md-em' }));
            break;
          case 'Blockquote':
            builder.add(node.from, node.to, Decoration.mark({ class: 'cm-md-quote' }));
            break;
          case 'InlineCode':
          case 'FencedCode':
            builder.add(node.from, node.to, Decoration.mark({ class: 'cm-md-code' }));
            break;
          case 'Link':
            builder.add(node.from, node.to, Decoration.mark({ class: 'cm-md-link' }));
            break;
          default:
            break;
        }
      },
    });
  }

  return builder.finish();
}

export function markdownDecorations() {
  return ViewPlugin.fromClass(
    class {
      decorations: DecorationSet;

      constructor(view: EditorView) {
        this.decorations = buildDecorations(view);
      }

      update(update: ViewUpdate) {
        if (update.docChanged || update.viewportChanged) {
          this.decorations = buildDecorations(update.view);
        }
      }
    },
    {
      decorations: (plugin) => plugin.decorations,
    },
  );
}
