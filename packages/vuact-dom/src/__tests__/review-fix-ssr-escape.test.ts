import { describe, expect, it } from 'vitest';
import {
  escapeHtmlAttribute,
  escapeInlineClassicScript,
  escapeInlineJSON,
} from '../server-render';

describe('M-E1 inline script / attribute escaping', () => {
  it('escapes a single quote in attribute values', () => {
    expect(escapeHtmlAttribute("it's")).toBe('it&#39;s');
    expect(escapeHtmlAttribute('"quoted"')).toBe('&quot;quoted&quot;');
    expect(escapeHtmlAttribute('<a>&')).toBe('&lt;a&gt;&amp;');
  });

  it('neutralizes closing/opening script tags in classic inline scripts', () => {
    const source = 'a</script><script>b</SCRIPT>c';
    const out = escapeInlineClassicScript(source);
    expect(out).not.toContain('</script>');
    expect(out).not.toContain('<script>');
    // The literal script delimiter characters are preserved but the tag
    // keyword is split into a unicode escape so the HTML parser cannot
    // recognize a closing/opening tag.
    expect(out).toContain('cript');
  });

  it('neutralizes HTML comment delimiters in classic inline scripts', () => {
    const out = escapeInlineClassicScript('x<!-- y -->z');
    expect(out).not.toContain('<!--');
    // The trailing comment delimiter is backslash-escaped so the script
    // rawtext parser cannot exit the script-escaped state on it.
    expect(out).toContain('\\-->');
  });

  it('leaves U+2028 / U+2029 untouched in classic inline scripts', () => {
    // Classic script source may contain JSON-like text where U+2028 / U+2029
    // act as whitespace; escaping them would break parsing (matches React Fizz).
    const out = escapeInlineClassicScript('a\u2028b\u2029c');
    expect(out).toContain('\u2028');
    expect(out).toContain('\u2029');
  });

  it('escapes `<` and line/paragraph separators in importmap JSON', () => {
    const out = escapeInlineJSON({ href: '</script><svg\u2029x>' });
    expect(out).not.toContain('</script>');
    expect(out).toContain('\\u003c');
    expect(out).toContain('\\u2029');
    // Still valid JSON.
    expect(JSON.parse(out)).toEqual({ href: '</script><svg\u2029x>' });
  });
});
