# Lexical read-only "Show more / less" example

A minimal standalone example answering
[facebook/lexical discussion #2226](https://github.com/facebook/lexical/discussions/2226):
how to add a **"Show more / Show less"** button to a Lexical editor used in **read-only** mode.

## The idea

In read-only mode (`editable: false`) Lexical renders your content into a plain,
non-editable DOM subtree. So collapsing/expanding it is a **presentational (CSS) concern** —
you clamp the height of the content container and toggle a class. You never touch the
`EditorState`, the nodes, or the selection.

Key pieces (see [`src/Demo.tsx`](src/Demo.tsx)):

- `LexicalComposer` with `editable: false` in `initialConfig`.
- A CSS line clamp (`-webkit-line-clamp`) applied via a `ro-content--clamped` class
  (see [`src/styles.css`](src/styles.css)).
- A `useState(expanded)` toggle that adds/removes that class.
- An overflow check (`scrollHeight > clientHeight`) so the button only appears when there is
  actually more to show, re-measured on resize with a `ResizeObserver`.

## Run it locally

```sh
npm install
npm run dev
```

Then open the URL Vite prints (default http://localhost:5173).

## Notes

- To truncate by **height** instead of by line count, swap the `-webkit-line-clamp` rule for
  `max-height` + `overflow: hidden` on `.ro-content--clamped`.
- To truncate by **node structure** (e.g. "show the first 2 paragraphs") rather than by visual
  height, read `editor.getEditorState()` and render a trimmed copy — but for the common
  "description card + Show more" case the CSS approach here is enough.

## License

[MIT](LICENSE)
