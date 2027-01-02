import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { toPlainText } from './compile-search.ts';

describe('toPlainText', () => {
  it('keeps the words of each block apart and the code readable', () => {
    assert.equal(
      toPlainText('<h2>Uno</h2><p>dos <strong>t</strong>res</p>\n<pre><code><span class="x">List</span>&lt;String&gt;</code></pre>'),
      'Uno dos tres List<String>',
    );
  });
});
