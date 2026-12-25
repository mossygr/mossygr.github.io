/**
 * Headings in the text: they start below the title of the page, skip no level,
 * and keep a fixed anchor when one is written, as in "## Code {#guide-code}".
 */
export default function remarkHeadings() {
  return (tree) => {
    const headings = [];
    (function collect(node) {
      if (node.type === 'heading') headings.push(node);
      node.children?.forEach(collect);
    })(tree);

    const shift = headings.some((node) => node.depth === 1) ? 1 : 0;
    let previous = 1;
    for (const node of headings) {
      node.depth = Math.min(6, previous + 1, Math.max(2, node.depth + shift));
      previous = node.depth;

      const last = node.children.at(-1);
      const anchor = last?.type === 'text' && last.value.match(/\s*\{#([^}]+)\}\s*$/);
      if (!anchor) continue;
      last.value = last.value.slice(0, anchor.index);
      node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id: anchor[1] } };
    }
  };
}
