import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { toHtml } from './markdown.ts';

describe('toHtml', () => {
  it('colors the code of a known language, and leaves the rest as it is', () => {
    assert.match(toHtml('```java\nreturn "a < b";\n```'), /<span class="hljs-keyword">return<\/span> <span class="hljs-string">"a &lt; b"|&quot;a &lt; b&quot;/);
    assert.equal(toHtml('```text\na < b\n```'), '<pre><code class="language-text">a &lt; b\n</code></pre>\n');
    assert.equal(toHtml('```\n<b>\n```'), '<pre><code>&lt;b&gt;\n</code></pre>\n');
  });
});
