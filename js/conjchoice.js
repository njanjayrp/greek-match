// Conjugate by choosing instead of typing. Same question shape as the Dates
// and Παραθετικά drills ({ topic, sub, prompt, answer, options }), so all three
// share one renderer — only the questions come from js/conjugations.js.
//
// The distractors are the verb's own forms: another person in the same tense,
// or the same person in another tense. Picking the right one therefore means
// hearing the ending, not recognising a word.

window.CONJCHOICE = (function () {

// Every label carries its English: knowing what "Παρατατικός" means is not
// what the drill is testing, and having to work it out first is the slow part.
const TENSES = [
    ["Ενεστώτας — present",   "present",   "now"],
    ["Παρατατικός — imperfect", "imperfect", "was …-ing / used to"],
    ["Αόριστος — past",       "aorist",    "did it once"],
    ["Μέλλοντας — future",    "future",    "will (θα)"],
    ["Προστακτική — command", "imperative", "do it! / don't!"]
];
// "All tenses" deals the four tenses of the indicative. The imperative asks
// different persons (εσύ / εσείς, do / don't), so it is only dealt on its own.
const MIXED = ["present", "imperfect", "aorist", "future"];
const TENSE_OF = Object.fromEntries(TENSES.map(([gr, t]) => [gr, t]));
const HINT_OF  = Object.fromEntries(TENSES.map(([, t, hint]) => [t, hint]));
const TOPICS   = TENSES.map(([gr]) => gr);

const PRONOUNS = [
    "εγώ", "εσύ", "αυτός / αυτή", "εμείς", "εσείς", "αυτοί / αυτές"
];
const PERSON_EN = ["I", "you", "he / she", "we", "you all", "they"];

const QUEUE_KEY = "greek_pick_queue";

function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// conjugations.js writes colloquial alternatives as "κάθισαν / καθίσανε"; an
// option has to be one form, so the drill offers the first and accepts it.
function form(v, tense, person) {
    const cell = tense === "imperative"
        ? (window.CONJUGATOR.imperative(v)[person] || {}).form
        : v[tense] && v[tense][person];
    return cell ? cell.split(" / ")[0].trim() : null;
}

// Verbs are dealt from a shuffled queue that survives reloads, so every verb
// comes up once before any verb comes up twice. Its own key, so choosing and
// typing do not eat each other's turns.
function takeFromQueue(verbs, size) {
    const byLemma = new Map(verbs.map(v => [v.lemma, v]));
    let queue = [];
    try { queue = JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]"); } catch (e) { queue = []; }
    queue = queue.filter(l => byLemma.has(l));

    const taken = [];
    while (taken.length < size) {
        if (!queue.length) {
            const fresh = shuffle(verbs.map(v => v.lemma).filter(l => !taken.includes(l)));
            if (!fresh.length) break;
            queue = fresh;
        }
        taken.push(queue.shift());
    }
    try { localStorage.setItem(QUEUE_KEY, JSON.stringify(queue)); } catch (e) { /* private mode */ }
    return taken.map(l => byLemma.get(l));
}

function tensesOf(v) { return MIXED.filter(t => v[t]); }

// The imperative's wrong options are the forms a learner actually confuses it
// with: the other number, the να-form without να, the present, the past — and
// for the negatives, μη + the imperative itself, the mistake the manual names.
function imperativeOptions(v, person) {
    const cells = window.CONJUGATOR.imperative(v).map(c => c.form.split(" / ")[0].trim());
    const one = (t, p) => form(v, t, p);
    const subj = p => one("future", p).replace(/^θα /, "");
    const not = (particle, f) => window.CONJUGATOR.withNot(particle, f);
    return [
        [cells[1], subj(1), one("present", 1), one("aorist", 1)],
        [cells[0], subj(4), one("present", 4), one("aorist", 4)],
        [cells[3], not("μη", cells[0]), not("δε", one("present", 1))],
        [cells[2], not("μη", cells[1]), not("δε", one("present", 4))]
    ][person];
}

function imperativeQuestion(v, person) {
    const cell = window.CONJUGATOR.imperative(v)[person];
    if (!cell) return null;
    const answer = form(v, "imperative", person);
    const wrong = [];
    for (const f of imperativeOptions(v, person))
        if (f && f !== answer && !wrong.includes(f)) wrong.push(f);
    if (wrong.length < 2) return null;
    return {
        topic:   TENSES.find(([, t]) => t === "imperative")[0],
        sub:     cell.label,
        prompt:  v.lemma,
        gloss:   v.english,
        answer,
        options: shuffle([answer, ...wrong.slice(0, 3)])
    };
}

// Wrong answers come from the same verb: first its other persons in this
// tense, then this person in its other tenses.
function distractors(v, tense, person, answer) {
    const sameTense = shuffle([0, 1, 2, 3, 4, 5].filter(p => p !== person))
        .map(p => form(v, tense, p));
    const otherTenses = shuffle(tensesOf(v).filter(t => t !== tense))
        .map(t => form(v, t, person));
    const out = [];
    for (const f of [...sameTense.slice(0, 2), ...otherTenses, ...sameTense.slice(2)]) {
        if (f && f !== answer && !out.includes(f)) out.push(f);
        if (out.length >= 3) break;
    }
    return out;
}

function question(v, tense, person) {
    const answer = form(v, tense, person);
    if (!answer) return null;
    const wrong = distractors(v, tense, person, answer);
    if (wrong.length < 2) return null;          // too few distinct forms to choose from
    const options = shuffle([answer, ...wrong.slice(0, 3)]);
    return {
        topic:   TENSES.find(([, t]) => t === tense)[0],
        sub:     PRONOUNS[person] + " (" + PERSON_EN[person] + ") · " + HINT_OF[tense],
        prompt:  v.lemma,
        gloss:   v.english,
        answer, options
    };
}

function imperativeRound(n) {
    const pool = (window.CONJUGATIONS || []).filter(v => v.imperative);
    const round = [];
    // persons are dealt from a deck too, so ten questions are not all εσύ
    let deck = [];
    for (const v of takeFromQueue(pool, Math.min(n, pool.length))) {
        if (!deck.length) deck = shuffle([0, 1, 2, 3]);
        const q = imperativeQuestion(v, deck.shift());
        if (q) round.push(q);
    }
    return round;
}

function buildRound(topic, n) {
    n = n || 10;
    if (TENSE_OF[topic] === "imperative") return imperativeRound(n);
    const verbs = (window.CONJUGATIONS || []).filter(v => tensesOf(v).length > 1);
    if (!verbs.length) return [];

    const wanted = topic && TENSE_OF[topic] ? TENSE_OF[topic] : null;
    const pool = wanted ? verbs.filter(v => v[wanted]) : verbs;
    if (!pool.length) return [];

    const order = takeFromQueue(pool, Math.min(n, pool.length));
    const round = [];
    let deck = [];

    for (const v of order) {
        let tense = wanted;
        if (!tense) {
            // Deal tenses from a shuffled deck so four questions cover all four
            // tenses instead of a round coming out all-present by chance.
            if (!deck.length) deck = shuffle(tensesOf(v));
            let i = deck.findIndex(t => v[t]);
            if (i === -1) { deck = shuffle(tensesOf(v)); i = deck.findIndex(t => v[t]); }
            if (i === -1) continue;
            tense = deck.splice(i, 1)[0];
        }
        // present 1sg is skipped — it is the lemma already printed above
        const person = shuffle([0, 1, 2, 3, 4, 5])
            .find(p => form(v, tense, p) && !(tense === "present" && p === 0));
        if (person === undefined) continue;
        const q = question(v, tense, person);
        if (q) round.push(q);
    }
    return shuffle(round);
}

return { TOPICS, buildRound, form, takeFromQueue, QUEUE_KEY };

})();
