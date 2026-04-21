import { WidgetType, ViewPlugin, Decoration, EditorView } from '@codemirror/view';
import type { DecorationSet, ViewUpdate } from '@codemirror/view';
import type { PluginValue } from '@codemirror/view';
import { RangeSetBuilder } from '@codemirror/state';
import { syntaxTree } from '@codemirror/language';
import type { SyntaxNodeRef } from '@lezer/common';
import { renderFretboard } from './renderer';

class FretboardWidget extends WidgetType {
  constructor(readonly source: string) {
    super();
  }

  toDOM(): HTMLElement {
    const div = document.createElement('div');
    div.className = 'fretboard-container';
    renderFretboard(this.source, div);
    return div;
  }

  eq(other: FretboardWidget): boolean {
    return other.source === this.source;
  }
}

class FretboardViewPlugin implements PluginValue {
  decorations: DecorationSet;

  constructor(view: EditorView) {
    this.decorations = this.buildDecorations(view);
  }

  update(update: ViewUpdate): void {
    if (update.docChanged || update.viewportChanged) {
      this.decorations = this.buildDecorations(update.view);
    }
  }

  buildDecorations(view: EditorView): DecorationSet {
    const builder = new RangeSetBuilder<Decoration>();
    const tree = syntaxTree(view.state);

    for (const { from, to } of view.visibleRanges) {
      tree.iterate({
        from,
        to,
        enter(node: SyntaxNodeRef) {
          if (node.name !== 'FencedCode') return;

          const infoNode = node.node.getChild('CodeInfo');
          if (!infoNode) return;

          const lang = view.state.doc.sliceString(infoNode.from, infoNode.to).trim();
          if (lang !== 'fretboard') return;

          const contentNode = node.node.getChild('CodeText');
          const source = contentNode
            ? view.state.doc.sliceString(contentNode.from, contentNode.to)
            : '';

          builder.add(node.from, node.to, Decoration.replace({ widget: new FretboardWidget(source) }));
        },
      });
    }

    return builder.finish();
  }
}

export const fretboardLivePreviewExtension = ViewPlugin.fromClass(FretboardViewPlugin, {
  decorations: v => v.decorations,
});
