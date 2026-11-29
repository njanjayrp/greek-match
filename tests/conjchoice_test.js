import { assert, assertEquals } from "jsr:@std/assert@1";
import { loadLibs } from "./helpers.js";

const { CONJCHOICE, CONJUGATIONS } = loadLibs();
const TENSE_OF = { "Ενεστώτας — present":"present", "Παρατατικός — imperfect":"imperfect",
                   "Αόριστος — past":"aorist", "Μέλλοντας — future":"future" };
const byLemma = Object.fromEntries(CONJUGATIONS.map(v => [v.lemma, v]));

Deno.test("every tense fills a round of ten", () => {
    for (const t of [null, ...CONJCHOICE.TOPICS]) {
        const round = CONJCHOICE.buildRound(t, 10);
        assertEquals(round.length, 10, String(t));
        for (const q of round) {
            assert(q.options.includes(q.answer), "answer not offered: " + q.prompt);
            assertEquals(new Set(q.options).size, q.options.length, "duplicate options");
            assert(q.options.length >= 3 && q.options.length <= 4, "option count");
            assert(q.gloss, "no English for " + q.prompt);
        }
    }
});

Deno.test("the answer is that verb's form for the tense and person asked", () => {
    for (let r = 0; r < 60; r++)
        for (const q of CONJCHOICE.buildRound(null, 10)) {
            const v = byLemma[q.prompt];
            assert(v, "unknown verb " + q.prompt);
            const tense = TENSE_OF[q.topic];
            const person = ["εγώ","εσύ","αυτός / αυτή","εμείς","εσείς","αυτοί / αυτές"]
                .indexOf(q.sub.split(" (")[0]);
            assert(person >= 0, "unreadable person: " + q.sub);
            assertEquals(q.answer, CONJCHOICE.form(v, tense, person),
                         `${q.prompt} ${tense} ${person}`);
        }
});

Deno.test("the wrong options are real forms of the same verb", () => {
    for (let r = 0; r < 60; r++)
        for (const q of CONJCHOICE.buildRound(null, 10)) {
            const v = byLemma[q.prompt];
            const all = new Set();
            for (const t of Object.values(TENSE_OF))
                for (let p = 0; p < 6; p++) {
                    const f = CONJCHOICE.form(v, t, p);
                    if (f) all.add(f);
                }
            for (const o of q.options)
                assert(all.has(o), `${o} is not a form of ${q.prompt}`);
        }
});

Deno.test("picking a tense asks only that tense", () => {
    for (const t of CONJCHOICE.TOPICS)
        for (const q of CONJCHOICE.buildRound(t, 10))
            assertEquals(q.topic, t);
});

Deno.test("the present is never asked in the 1sg it already prints", () => {
    for (let r = 0; r < 100; r++)
        for (const q of CONJCHOICE.buildRound(null, 10))
            assert(!(q.topic.startsWith("Ενεστώτας") && q.answer === q.prompt),
                   "asked for the lemma it had just shown: " + q.prompt);
});

Deno.test("every verb comes up before any verb comes up twice", () => {
    const lib = loadLibs();
    const verbs = lib.CONJUGATIONS.filter(v =>
        ["present","imperfect","aorist","future"].filter(t => v[t]).length > 1);
    // The round that empties the queue tops up from a fresh one and is then
    // shuffled, so the check is per round: the first ⌈n/10⌉ rounds reach every verb.
    const seen = [];
    for (let r = 0; r < Math.ceil(verbs.length / 10); r++)
        for (const q of lib.CONJCHOICE.buildRound(null, 10)) seen.push(q.prompt);
    for (const v of verbs)
        assert(seen.includes(v.lemma), v.lemma + " never came up while others repeated");
});

Deno.test("every label says in English what is being asked", () => {
    for (const t of CONJCHOICE.TOPICS)
        assert(/ — (present|imperfect|past|future|command)$/.test(t), "Greek-only tense label: " + t);
    for (let r = 0; r < 20; r++)
        for (const q of CONJCHOICE.buildRound(null, 10)) {
            assert(/\((I|you|he \/ she|we|you all|they)\)/.test(q.sub), "no English person: " + q.sub);
            assert(/· (now|was …-ing \/ used to|did it once|will \(θα\))$/.test(q.sub),
                   "no plain-English hint: " + q.sub);
        }
});

Deno.test("the imperative asks εσύ / εσείς, do and don't, and builds the negative from the να-form", () => {
    const lib = loadLibs();
    const seen = new Set();
    for (let r = 0; r < 20; r++)
        for (const q of lib.CONJCHOICE.buildRound("Προστακτική — command", 10)) {
            const v = byLemma[q.prompt];
            assert(v && v.imperative, "asked a verb with no imperative: " + q.prompt);
            assert(q.options.includes(q.answer), "answer not offered: " + q.prompt);
            assertEquals(new Set(q.options).size, q.options.length, "duplicate options");
            seen.add(q.sub);
            if (q.sub.includes("don't")) {
                assert(/^μην? /.test(q.answer), "a prohibition without μη: " + q.answer);
                const subj = v.future[q.sub.startsWith("εσύ") ? 1 : 4].split(" / ")[0].replace(/^θα /, "");
                assertEquals(q.answer.replace(/^μην? /, ""), subj, q.prompt);
            } else {
                const cell = v.imperative[q.sub.startsWith("εσύ") ? 0 : 1];
                assertEquals(q.answer, cell.split(" / ")[0], q.prompt);
            }
        }
    assertEquals(seen.size, 4, "not every slot came up: " + [...seen].join(", "));
});

Deno.test("μη becomes μην before a vowel and κ π τ ξ ψ γκ μπ ντ", () => {
    const { CONJUGATOR } = loadLibs();
    assertEquals(CONJUGATOR.withNot("μη", "γράψεις"), "μη γράψεις");
    assertEquals(CONJUGATOR.withNot("μη", "φας"), "μη φας");
    assertEquals(CONJUGATOR.withNot("μη", "ξεχάσεις"), "μην ξεχάσεις");
    assertEquals(CONJUGATOR.withNot("μη", "ανοίξετε"), "μην ανοίξετε");
    assertEquals(CONJUGATOR.withNot("μη", "πας"), "μην πας");
    assertEquals(CONJUGATOR.withNot("μη", "μπεις"), "μην μπεις");
    assertEquals(CONJUGATOR.withNot("μη", "βγεις"), "μη βγεις");
});

Deno.test("the mixed round still deals only the four tenses", () => {
    for (let r = 0; r < 30; r++)
        for (const q of CONJCHOICE.buildRound(null, 10))
            assert(!q.topic.startsWith("Προστακτική"), "imperative leaked into All tenses");
});
