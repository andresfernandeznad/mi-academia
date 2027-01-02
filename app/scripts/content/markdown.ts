import hljs from 'highlight.js/lib/common';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import http from 'highlight.js/lib/languages/http';
import { Marked } from 'marked';

hljs.registerLanguage('http', http);
hljs.registerLanguage('dockerfile', dockerfile);

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Code is colored here, so that the app only needs a few CSS rules and no JavaScript. */
const markdown = new Marked({
  renderer: {
    code({ text, lang = '' }) {
      const language = lang.split(/\s/)[0];
      const html = hljs.getLanguage(language) ? hljs.highlight(text, { language }).value : escape(text);
      return `<pre><code${language ? ` class="language-${escape(language)}"` : ''}>${html}\n</code></pre>\n`;
    },
  },
});

export const toHtml = (source: string): string => markdown.parse(source, { async: false });
export const toInlineHtml = (source: string): string => markdown.parseInline(source, { async: false });
