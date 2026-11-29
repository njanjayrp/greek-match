
## Tests

```
deno test --allow-read tests/
```

The suite loads the real `js/*.js` against a stub DOM, so it covers the data
(`words.json` shape, group sizes, no duplicates), the conjugator (derived forms
checked against every hand-written table), the Dates generators in both
directions, and the app itself (boot, every mode, ★ Marked, Browse search).

## Adding a grammar topic

Everything grammar-related hangs off one list, `TOPICS` in
[js/grammar.js](js/grammar.js). A new topic is one entry:

```js
{
    id: "pronouns",                   // unique, also the menu value
    title: "Αντωνυμίες",              // the Greek name, shown in brackets
    en: "Pronouns",                   // the English name, which leads in the menu
    area: "Ονόματα & αντωνυμίες",
    blurb: "Weak pronouns and where they sit",
    sentences: ["Αντωνυμίες"],        // sentences.json topics it owns
    manual: `<article class="manual"> … </article>`,
    drills: [{ format: "choose", src: "js/pronouns.js", global: "PRONOUNS" }]   // optional
}
```

- **Grammar** has one menu, "Pronouns (Αντωνυμίες)", grouped by area. Picking
  a topic shows its explanation with a **Practise — choose** and a
  **Practise — type** button above and below it, only the ones the topic has.
  A round has a "← Back to the explanation" link. There is no tab row, no
  separate Practice section and no lesson filter; the explanation names the
  book lessons that teach the topic (from `js/lessons.js`).
- **Practise — choose** deals the topic's sentences and its `choose` drills;
  **Practise — type** deals its `write` drills.
- A drill names a script and the global it defines; the app pulls it in the
  first time the Grammar section opens. The script is shaped like
  `js/compare.js` or `js/wordform.js`: `{ TOPICS: [...], buildRound(topic, n) }`
  with questions `{ topic, sub, prompt, answer, options }`. Drop the file in
  `js/` — there is no `<script>` tag to add, no service-worker list to extend
  and no version to bump: the worker is network-first and caches whatever it
  serves.

`tests/grammar_test.js` holds the registry to this contract, so a topic that
forgets its manual or ships a malformed drill fails the suite.
