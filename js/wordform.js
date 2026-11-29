// Παραγωγή Λέξεων — building words. Same question shape as js/compare.js and
// js/datetime.js ({ topic, sub, prompt, answer, options }), so it shares their
// renderer. Choosing only: the point is to recognise the pattern, not to spell it.
//
// The words lean on words.json — the fabrics, the seasons, πονόλαιμος,
// ηλιοθεραπεία, πολυκατοικία — topped up with a few everyday ones (πρωί,
// σχολείο) that the dictionary leaves out because they are already known.
//
// Wrong options in "noun → adjective" are the same stem with the other endings
// (βαμβακ-ικός, βαμβακ-ινός …): not words, which is exactly what makes them
// wrong, and every one has been checked not to be a real word by accident.

window.WORDFORM = (function () {

const TOPICS = [
    "Επίθετα — noun → adjective",
    "Τι σημαίνει; — what it means",
    "Σύνθετες — compounds",
    "Σημεία του ορίζοντα — the compass"
];

// ── Noun → adjective ─────────────────────────────────────────────────────────
// [noun, its English, adjective, the adjective's English, kind, three wrong forms]

const ADJ = [
    // made of
    ["το βαμβάκι",   "cotton",   "βαμβακερός",  "made of cotton",  "made of", ["βαμβακικός", "βαμβακινός", "βαμβακένιος"]],
    ["το μαλλί",     "wool",     "μάλλινος",    "made of wool",    "made of", ["μαλλινός", "μαλλικός", "μαλλερός"]],
    ["το μετάξι",    "silk",     "μεταξωτός",   "made of silk",    "made of", ["μεταξικός", "μεταξινός", "μεταξερός"]],
    ["το δέρμα",     "leather",  "δερμάτινος",  "made of leather", "made of", ["δέρμινος", "δερμερός", "δερμένιος"]],
    ["η γούνα",      "fur",      "γούνινος",    "made of fur",     "made of", ["γουνικός", "γουνερός", "γουνένιος"]],
    ["το βελούδο",   "velvet",   "βελούδινος",  "made of velvet",  "made of", ["βελουδικός", "βελουδερός", "βελουδινός"]],
    ["το χαρτί",     "paper",    "χάρτινος",    "made of paper",   "made of", ["χαρτινός", "χαρτερός", "χαρτένιος"]],
    ["το σίδερο",    "iron",     "σιδερένιος",  "made of iron",    "made of", ["σιδερικός", "σιδερινός", "σιδέρινος"]],
    ["το ξύλο",      "wood",     "ξύλινος",     "made of wood",    "made of", ["ξυλινός", "ξυλικός", "ξυλερός"]],
    ["η πέτρα",      "stone",    "πέτρινος",    "made of stone",   "made of", ["πετρινός", "πετρικός", "πετρένιος"]],
    ["το γυαλί",     "glass",    "γυάλινος",    "made of glass",   "made of", ["γυαλινός", "γυαλερός", "γυαλένιος"]],
    ["το ασήμι",     "silver",   "ασημένιος",   "made of silver",  "made of", ["ασημικός", "ασημινός", "ασημερός"]],
    // time and season
    ["το καλοκαίρι", "summer",    "καλοκαιρινός",  "summer (adj)",    "time", ["καλοκαιρικός", "καλοκαίρινος", "καλοκαιρερός"]],
    ["ο χειμώνας",   "winter",    "χειμωνιάτικος", "winter (adj)",    "time", ["χειμωνικός", "χειμωνινός", "χειμωνερός"]],
    ["η άνοιξη",     "spring",    "ανοιξιάτικος",  "spring (adj)",    "time", ["ανοιξικός", "ανοιξινός", "ανοιξερός"]],
    ["το φθινόπωρο", "autumn",    "φθινοπωρινός",  "autumn (adj)",    "time", ["φθινοπωρικός", "φθινοπώρινος", "φθινοπωρερός"]],
    ["το πρωί",      "morning",   "πρωινός",       "morning (adj)",   "time", ["πρωικός", "πρωιάτικος", "πρωερός"]],
    ["το βράδυ",     "evening",   "βραδινός",      "evening (adj)",   "time", ["βραδικός", "βραδιάτικος", "βραδερός"]],
    ["το απόγευμα",  "afternoon", "απογευματινός", "afternoon (adj)", "time", ["απογευμινός", "απογευματικός", "απογευματερός"]],
    ["σήμερα",       "today",     "σημερινός",     "today's",         "time", ["σημερικός", "σημερένιος", "σημερερός"]],
    ["η νύχτα",      "night",     "νυχτερινός",    "night (adj)",     "time", ["νυχτινός", "νυχτιάτικος", "νυχτένιος"]],
    ["αύριο",        "tomorrow",  "αυριανός",      "tomorrow's",      "time", ["αυρινός", "αυρικός", "αυριάτικος"]],
    // to do with: -ικός
    ["η φύση",       "nature",    "φυσικός",     "natural",          "to do with", ["φυσινός", "φυσερός", "φυσένιος"]],
    ["η τράπεζα",    "bank",      "τραπεζικός",  "banking",          "to do with", ["τραπεζινός", "τραπεζερός", "τραπεζένιος"]],
    ["ο φίλος",      "friend",    "φιλικός",     "friendly",         "to do with", ["φιλινός", "φιλερός", "φιλένιος"]],
    ["το κέντρο",    "centre",    "κεντρικός",   "central",          "to do with", ["κεντρινός", "κεντρερός", "κεντρένιος"]],
    ["ο φοιτητής",   "student",   "φοιτητικός",  "student (adj)",    "to do with", ["φοιτητινός", "φοιτητερός", "φοιτητένιος"]],
    ["το σχολείο",   "school",    "σχολικός",    "school (adj)",     "to do with", ["σχολινός", "σχολερός", "σχολιάτικος"]],
    ["η ιστορία",    "history",   "ιστορικός",   "historic",         "to do with", ["ιστορινός", "ιστορερός", "ιστοριάτικος"]],
    ["ο τουρισμός",  "tourism",   "τουριστικός", "tourist (adj)",    "to do with", ["τουρισμικός", "τουρισμινός", "τουριστινός"]],
    ["ο πολιτισμός", "culture",   "πολιτιστικός","cultural",         "to do with", ["πολιτισμινός", "πολιτιστινός", "πολιτισμερός"]],
    ["το χωριό",     "village",   "χωριάτικος",  "village-style",    "to do with", ["χωρινός", "χωριερός", "χωριένιος"]],
    ["η θάλασσα",    "sea",       "θαλασσινός",  "of the sea",       "to do with", ["θαλασσικός", "θαλάσσινος", "θαλασσερός"]],
    // having, full of: -ερός
    ["η μύτη",       "nose",      "μυτερός",     "pointed",          "having", ["μυτικός", "μυτινός", "μυτένιος"]],
    ["ο τρόμος",     "terror",    "τρομερός",    "terrific",         "having", ["τρομικός", "τρομινός", "τρομένιος"]],
    ["το λάδι",      "oil",       "λαδερός",     "cooked in oil",    "having", ["λαδικός", "λαδινός", "λαδένιος"]],
    ["η δροσιά",     "coolness",  "δροσερός",    "cool, refreshing", "having", ["δροσικός", "δροσινός", "δροσένιος"]],
    // the ones that do not follow
    ["ο βορράς",     "north",     "βόρειος",     "northern",         "odd", ["βορρικός", "βορράτικος", "βορρερός"]],
    ["ο νότος",      "south",     "νότιος",      "southern",         "odd", ["νοτικός", "νοτιάτικος", "νοτένιος"]],
    ["η ανατολή",    "east",      "ανατολικός",  "eastern",          "to do with", ["ανατολινός", "ανατολερός", "ανατόλιος"]],
    ["η δύση",       "west",      "δυτικός",     "western",          "odd", ["δυσικός", "δυσινός", "δύσιος"]],
    ["το βουνό",     "mountain",  "ορεινός",     "mountainous",      "odd", ["βουνικός", "βουνινός", "βουνερός"]],
    ["το φως",       "light",     "φωτεινός",    "bright",           "odd", ["φωσικός", "φωσινός", "φωσερός"]],
    ["η Ελλάδα",     "Greece",    "ελληνικός",   "Greek",            "odd", ["ελλαδινός", "ελλαδερός", "ελληνινός"]],
    ["ο γιατρός",    "doctor",    "ιατρικός",    "medical",          "odd", ["γιατρινός", "γιατρερός", "γιατρένιος"]],
    ["η διαφορά",    "difference","διαφορετικός","different",        "odd", ["διαφορινός", "διαφορερός", "διαφορένιος"]]
].map(([noun, nounEn, adj, adjEn, kind, wrong]) => ({ noun, nounEn, adj, adjEn, kind, wrong }));

const KIND_HINT = {
    "made of":    "what it is made of",
    "time":       "time of day or season",
    "to do with": "to do with …",
    "having":     "having, full of …",
    "odd":        "careful, this one is irregular"
};

// ── Compounds ────────────────────────────────────────────────────────────────
// [compound (with its article if it is a noun), English, first word, second word]

const COMPOUNDS = [
    ["ο πονόλαιμος",       "sore throat",          "πόνος",    "λαιμός"],
    ["ο πονοκέφαλος",      "headache",             "πόνος",    "κεφάλι"],
    ["η ηλιοθεραπεία",     "sunbathing",           "ήλιος",    "θεραπεία"],
    ["η πολυκατοικία",     "apartment block",      "πολύς",    "κατοικία"],
    ["η μονοκατοικία",     "detached house",       "μόνος",    "κατοικία"],
    ["η πολυθρόνα",        "armchair",             "πολύς",    "θρόνος"],
    ["η ακτινογραφία",     "X-ray",                "ακτίνα",   "γραφή"],
    ["το αεροδρόμιο",      "airport",              "αέρας",    "δρόμος"],
    ["το Σαββατοκύριακο",  "weekend",              "Σάββατο",  "Κυριακή"],
    ["η ψαρόσουπα",        "fish soup",            "ψάρι",     "σούπα"],
    ["ο πορτοκαλόχυμος",   "orange juice",         "πορτοκάλι","χυμός"],
    ["τα μαχαιροπίρουνα",  "cutlery",              "μαχαίρι",  "πιρούνι"],
    ["το αγριογούρουνο",   "wild boar",            "άγριος",   "γουρούνι"],
    ["η ντοματοσαλάτα",    "tomato salad",         "ντομάτα",  "σαλάτα"],
    ["το κρασοπότηρο",     "wine glass",           "κρασί",    "ποτήρι"],
    ["κοκκινομάλλης",      "red-haired",           "κόκκινος", "μαλλιά"],
    ["ασπρομάλλης",        "white-haired",         "άσπρος",   "μαλλιά"],
    ["ασπρόμαυρος",        "black and white",      "άσπρος",   "μαύρος"],
    ["γλυκόξινος",         "sweet and sour",       "γλυκός",   "ξινός"],
    ["βορειοδυτικός",      "northwestern",         "βόρειος",  "δυτικός"],
    ["νοτιοανατολικός",    "southeastern",         "νότιος",   "ανατολικός"],
    ["καλοπερνάω",         "to have a good time",  "καλά",     "περνάω"],
    ["ανοιγοκλείνω",       "to open and shut",     "ανοίγω",   "κλείνω"],
    ["ανεβοκατεβαίνω",     "to go up and down",    "ανεβαίνω", "κατεβαίνω"]
].map(([word, en, a, b]) => ({ word, en, a, b }));

// ── The compass ──────────────────────────────────────────────────────────────
// Each row is one question in both directions; its set is what the wrong
// options are drawn from, so a noun is never offered against an adverb.

const COMPASS = [
    ["north", "ο βορράς", "noun"], ["south", "ο νότος", "noun"],
    ["east", "η ανατολή", "noun"], ["west", "η δύση", "noun"],
    ["northern", "βόρειος", "adj"], ["southern", "νότιος", "adj"],
    ["eastern", "ανατολικός", "adj"], ["western", "δυτικός", "adj"],
    ["northeastern", "βορειοανατολικός", "adj"], ["northwestern", "βορειοδυτικός", "adj"],
    ["southeastern", "νοτιοανατολικός", "adj"], ["southwestern", "νοτιοδυτικός", "adj"],
    ["in the north", "στα βόρεια", "in"], ["in the south", "στα νότια", "in"],
    ["in the east", "στα ανατολικά", "in"], ["in the west", "στα δυτικά", "in"],
    ["in the northeast", "στα βορειοανατολικά", "in"], ["in the northwest", "στα βορειοδυτικά", "in"],
    ["in the southeast", "στα νοτιοανατολικά", "in"], ["in the southwest", "στα νοτιοδυτικά", "in"],
    ["Northern Greece", "η Βόρεια Ελλάδα", "place"], ["Western Greece", "η Δυτική Ελλάδα", "place"],
    ["Southeast Asia", "η Νοτιοανατολική Ασία", "place"], ["South Africa", "η Νότια Αφρική", "place"],
    ["North America", "η Βόρεια Αμερική", "place"], ["Eastern Europe", "η Ανατολική Ευρώπη", "place"]
].map(([en, gr, set]) => ({ en, gr, set }));

// ── Helpers ──────────────────────────────────────────────────────────────────

function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function bare(w) { return w.replace(/^(ο|η|το|οι|τα) /, ""); }
function articleOf(w) { const m = /^(ο|η|το|τα) /.exec(w); return m ? m[1] : null; }

// Up to three distinct wrong options, the preferred ones first.
function wrongs(answer, preferred, rest) {
    const out = [];
    for (const o of [...preferred, ...rest])
        if (o && o !== answer && !out.includes(o)) { out.push(o); if (out.length === 3) break; }
    return out;
}

function q(sub, prompt, gloss, answer, wrong, topic) {
    return { topic, sub, prompt, gloss, answer, options: shuffle([answer, ...wrong]) };
}

// ── Question makers, one per sub-topic ───────────────────────────────────────

function adjective(item) {
    return q("Make the adjective · " + KIND_HINT[item.kind],
             item.noun, item.nounEn + " → " + item.adjEn,
             item.adj, item.wrong, TOPICS[0]);
}

// The wrong meanings come from the same kind first — "made of wool" against
// "made of silk" is the question worth asking, not against "tomorrow's".
function meaning(item) {
    const same = shuffle(ADJ.filter(x => x !== item && x.kind === item.kind)).map(x => x.adjEn);
    const other = shuffle(ADJ.filter(x => x.kind !== item.kind)).map(x => x.adjEn);
    return q("What does it mean? · from " + item.noun,
             item.adj, "",
             item.adjEn, wrongs(item.adjEn, same.slice(0, 2), other), TOPICS[1]);
}

// Three kinds of compound question: take it apart, put it together, and the
// article — which the compound's own ending decides.
function compound(item) {
    const others = shuffle(COMPOUNDS.filter(x => x !== item));
    const sharing = others.filter(x => x.a === item.a || x.b === item.b || x.a === item.b || x.b === item.a);
    const kinds = ["split", "join"];
    if (articleOf(item.word)) kinds.push("article");
    const kind = pick(kinds);

    if (kind === "split") {
        const pair = x => x.a + " + " + x.b;
        // a near miss built from this word's own parts is the hard one to rule out
        const swapped = sharing.map(x => x.a === item.a ? item.a + " + " + x.b : x.a + " + " + item.b);
        return q("Which two words is it made of?", item.word, item.en,
                 pair(item), wrongs(pair(item), [...new Set(swapped)].slice(0, 2), others.map(pair)), TOPICS[2]);
    }
    if (kind === "join") {
        return q("Join them into one word", item.a + " + " + item.b, item.en,
                 bare(item.word), wrongs(bare(item.word), sharing.map(x => bare(x.word)), others.map(x => bare(x.word))),
                 TOPICS[2]);
    }
    const art = articleOf(item.word);
    const options = art === "τα" ? ["ο", "η", "το", "τα"] : ["ο", "η", "το"];
    // the compound's own ending decides, not the gender of the word it came from:
    // το κεφάλι but ο πονοκέφαλος, ο δρόμος but το αεροδρόμιο
    return { topic: TOPICS[2], sub: "Which article? · look at the ending",
             prompt: "___ " + bare(item.word), gloss: item.en, answer: art, options };
}

function compass(item) {
    const sameSet = shuffle(COMPASS.filter(x => x !== item && x.set === item.set));
    if (Math.random() < 0.5) {
        return q("In Greek?", item.en, "", item.gr, wrongs(item.gr, sameSet.map(x => x.gr), []), TOPICS[3]);
    }
    return q("What does it mean?", item.gr, "", item.en, wrongs(item.en, sameSet.map(x => x.en), []), TOPICS[3]);
}

const SOURCES = [
    [ADJ, adjective], [ADJ, meaning], [COMPOUNDS, compound], [COMPASS, compass]
];

// Each sub-topic deals its items from its own shuffled deck, kept for the
// session, so the next round carries on instead of starting over.
const decks = {};
function deal(i, n) {
    const [items] = SOURCES[i];
    const out = [];
    while (out.length < n) {
        if (!decks[i] || !decks[i].length) decks[i] = shuffle(items);
        const next = decks[i].shift();
        if (out.includes(next) && items.length >= n) continue;
        out.push(next);
    }
    return out;
}

function buildRound(topic, n) {
    n = n || 10;
    const i = TOPICS.indexOf(topic);
    if (i >= 0) return deal(i, n).map(SOURCES[i][1]);
    // all four: spread the round across them
    const round = [];
    for (let k = 0; k < n; k++) {
        const s = k % SOURCES.length;
        round.push(SOURCES[s][1](deal(s, 1)[0]));
    }
    return shuffle(round);
}

return { TOPICS, ADJ, COMPOUNDS, COMPASS, buildRound };

})();
