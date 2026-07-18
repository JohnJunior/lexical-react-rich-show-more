import {LexicalComposer} from '@lexical/react/LexicalComposer';
import {ContentEditable} from '@lexical/react/LexicalContentEditable';
import {LexicalErrorBoundary} from '@lexical/react/LexicalErrorBoundary';
import {RichTextPlugin} from '@lexical/react/LexicalRichTextPlugin';
import {
  $createParagraphNode,
  $createTextNode,
  $getRoot,
  type EditorThemeClasses,
} from 'lexical';
import * as React from 'react';
import {useEffect, useLayoutEffect, useRef, useState} from 'react';

// A tiny theme just so paragraphs get some spacing.
const theme: EditorThemeClasses = {
  paragraph: 'ro-paragraph',
};

// Prefill the (read-only) editor with enough content to overflow the clamp.
const PARAGRAPHS = [
  'Lexical is an extensible text editor framework that does things a little ' +
    'differently. In read-only mode the editor simply renders your content ' +
    'into a plain, non-editable DOM subtree.',
  'Because of that, truncating the content behind a "Show more" button is a ' +
    'purely presentational concern: you clamp the height of the content ' +
    'container with CSS and toggle a class. You never touch the EditorState, ' +
    'the nodes, or the selection.',
  'This paragraph exists only to make the content tall enough that the clamp ' +
    'actually hides something, so the "Show more" button has a reason to ' +
    'appear. Collapse it again with "Show less".',
  'And one more line for good measure, proving the overflow detection hides ' +
    'the button when everything already fits.',
];

function prefill(): void {
  const root = $getRoot();
  if (root.getFirstChild() !== null) {
    return;
  }
  for (const text of PARAGRAPHS) {
    const paragraph = $createParagraphNode();
    paragraph.append($createTextNode(text));
    root.append(paragraph);
  }
}

const initialConfig = {
  editable: false,
  editorState: prefill,
  namespace: 'ReadOnlyShowMoreDemo',
  nodes: [],
  onError(error: Error) {
    throw error;
  },
  theme,
};

const LINE_CLAMP = 4;

function ReadOnlyShowMore(): React.JSX.Element {
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // Measure after layout: the button should only appear when the clamped
  // content is actually taller than what we show.
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (el === null) {
      return;
    }
    // scrollHeight is the full content height; clientHeight is the clamped
    // (visible) height. If the former exceeds the latter, there is more to see.
    setOverflowing(el.scrollHeight > el.clientHeight + 1);
  }, []);

  // Re-measure on resize (line wrapping changes how many lines the text takes).
  useEffect(() => {
    const el = contentRef.current;
    if (el === null || typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver(() => {
      if (!expanded) {
        setOverflowing(el.scrollHeight > el.clientHeight + 1);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [expanded]);

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className="ro-container">
        <div
          ref={contentRef}
          className={expanded ? 'ro-content' : 'ro-content ro-content--clamped'}
          style={{'--ro-line-clamp': LINE_CLAMP} as React.CSSProperties}>
          <RichTextPlugin
            contentEditable={<ContentEditable className="ro-editable" />}
            ErrorBoundary={LexicalErrorBoundary}
          />
        </div>
        {overflowing && (
          <button
            type="button"
            className="ro-toggle"
            onClick={() => setExpanded((value) => !value)}>
            {expanded ? 'Show less' : 'Show more'}
          </button>
        )}
      </div>
    </LexicalComposer>
  );
}

export default function Demo(): React.JSX.Element {
  return (
    <div className="ro-page">
      <h1>Read-only editor with “Show more / less”</h1>
      <p className="ro-note">
        The Lexical editor below is read-only (<code>editable: false</code>).
        The content is clamped to {LINE_CLAMP} lines with CSS; the button
        toggles a class — no EditorState changes involved.
      </p>
      <ReadOnlyShowMore />
    </div>
  );
}
