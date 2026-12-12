// Run: node --experimental-strip-types lib/blog.check.ts
import assert from "node:assert/strict";
import { slugify, textToHtml } from "./blog.ts";

assert.equal(slugify("Shani Sade Sati: What It Means!"), "shani-sade-sati-what-it-means");
assert.equal(slugify("शनि"), "");
assert.equal(
  textToHtml("## Intro\n\nLine one\nline **two**\n\n- a\n- b\n\n> quote\n\n<script>x</script> [site](https://x.com)"),
  '<h2>Intro</h2>\n<p>Line one<br>line <strong>two</strong></p>\n<ul><li>a</li><li>b</li></ul>\n<blockquote><p>quote</p></blockquote>\n<p>&lt;script&gt;x&lt;/script&gt; <a href="https://x.com">site</a></p>'
);
assert.equal(textToHtml("[bad](javascript:alert(1))"), "<p>[bad](javascript:alert(1))</p>");
console.log("blog checks passed");
