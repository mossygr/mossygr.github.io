/** Passes the language and the title of a code block, as in ```cpp title="robot.h", on to rehype-article. */
export default {
  name: 'code-title',
  pre(node) {
    node.properties['data-language'] = this.options.lang;
    const title = this.options.meta?.__raw?.match(/title="([^"]+)"/)?.[1];
    if (title) node.properties['data-title'] = title;
  },
};
