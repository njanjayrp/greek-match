import { assert, assertEquals } from "jsr:@std/assert@1";
import { loadLibs, readWords } from "./helpers.js";

const { WORDFORM } = loadLibs();
const bare = w => w.replace(/^(ο|η|το|οι|τα) /, "");
const dict = new Set(readWords().map(w => bare(w.greek).split(/[ ,(]/)[0]));

Deno.test("every sub-topic fills a round of ten with sound questions", () => {
    for (const t of [null, ...WORDFORM.TOPICS])
        for (let r = 0; r < 20; r++) {
            const round = WORDFORM.buildRound(t, 10);
            assertEquals(round.length, 10, String(t));
            for (const q of round) {
                assert(q.options.includes(q.answer), "answer not offered: " + q.prompt);
                assertEquals(new Set(q.options).size, q.options.length, "duplicate options: " + q.options);
                assert(q.options.length >= 3, "too few options: " + q.prompt);
                assert(q.prompt && q.sub && q.topic, "incomplete question");
            }
        }
});

Deno.test("a wrong adjective is never a right one", () => {
    const real = new Set(WORDFORM.ADJ.map(x => x.adj));
    for (const x of WORDFORM.ADJ) {
        assertEquals(x.wrong.length, 3, x.adj);
        for (const w of x.wrong) assert(!real.has(w), w + " is offered as wrong but is a real answer");
        for (const w of x.wrong) assert(!dict.has(w), w + " is offered as wrong but is in words.json");
    }
});

Deno.test("the compound article question follows the compound's ending", () => {
    for (let r = 0; r < 50; r++)
        for (const q of WORDFORM.buildRound("Σύνθετες — compounds", 10)) {
            if (!q.prompt.startsWith("___ ")) continue;
            const w = q.prompt.slice(4);
            const want = /α$/.test(w) && q.answer === "τα" ? "τα"
                       : /ος$/.test(w) ? "ο" : /[αη]$/.test(w) ? "η" : "το";
            assertEquals(q.answer, want, w);
        }
});

Deno.test("the drill leans on words.json", () => {
    const fromDict = WORDFORM.ADJ.filter(x => dict.has(x.adj) || dict.has(bare(x.noun))).length
                   + WORDFORM.COMPOUNDS.filter(c => dict.has(bare(c.word))).length;
    assert(fromDict >= 30, "only " + fromDict + " items come from words.json");
});
