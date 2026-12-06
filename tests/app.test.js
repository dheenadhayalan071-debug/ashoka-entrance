const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const html = fs.readFileSync(path.join(__dirname, "..", "Ashoka-Sprint.html"), "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const dataScript = scripts.find((s) => /const BANK\s*=/.test(s));
const resourceScript = scripts.find((s) => /const RES\s*=/.test(s));
const appScript = scripts.find((s) => /const KEY\s*=/.test(s));

const API = `;globalThis.__API__ = {
  BANK, MOCKKEY, PAPER_KEYS, PAPER_INFO, PAPER_PAGES, PAPER_QUESTIONS,
  PAPER_FIGURES, OFFICIAL, RES, PROMPTS, LESSONS,
  PROMPT_LAB, ESSAY_SAMPLE, essayPromptText, wordcount,
  validate, blank, render, tick, submitQuiz, finishEssay, doneCount, totalCount,
  startQuiz, startPaper, beginPaper, cancelPaper, openPaperPage, jumpQuestion,
  answer, saveNext, markReviewNext, clearAnswer, exitExam, reviewMock, examHall,
  act, go, goBack, beginLast30, restartLast30, startLast30Recall, openFinalSection,
  openResource, closeResource, load, save, findLast, shuffle,
  startEssay, setEssayTab, setGuidePrompt,
  catStats, weakestCat,
  MATH_BANK, REPAIR_DRILLS, RECALL_DECK, SPRINT_TASKS, AI_MODELS,
  startMath, answerMath, nextMath, setMathConfidence, mathLab,
  weakestMathCat, mathCategoryStats, bankItem,
  answerRepair, moveRepair, learn, revealRecall, rateRecall,
  aiCoach, localCoach, sendAI, setAIKey, testAIConnection, scrollAI,
  finalSheet, resources, rewardPop, updateGameHud, currentStreak, toggleTask,
  get S() { return S; }, set S(v) { S = v; },
  get ai() { return ai; }, get repairIndex() { return repairIndex; },
  get recallIndex() { return recallIndex; },
  get recallFlipped() { return recallFlipped; },
  get reader() { return reader; }, get recovered() { return recovered; },
  get pendingPaper() { return pendingPaper; },
  get pageViewer() { return pageViewer; },
  get essayTab() { return essayTab; },
  get guidePrompt() { return guidePrompt; },
  get storageOK() { return storageOK; }
};`;

function makeElement() {
  const classes = new Set();
  return {
    classList: {
      add: (...names) => names.forEach((n) => classes.add(n)),
      remove: (...names) => names.forEach((n) => classes.delete(n)),
      toggle: (name, on) => (on ? classes.add(name) : classes.delete(name)),
      contains: (name) => classes.has(name),
    },
    style: {},
    dataset: {},
    value: "",
    textContent: "",
    innerHTML: "",
    addEventListener() {},
    append() {},
    remove() {},
    click() {},
    querySelector() { return makeElement(); },
    querySelectorAll() { return []; },
    scrollIntoView() {},
    setAttribute() {},
    getAttribute() { return null; },
  };
}

function loadApp(seed) {
  const elements = new Map();
  const document = {
    querySelector(selector) {
      if (!elements.has(selector)) elements.set(selector, makeElement());
      return elements.get(selector);
    },
    querySelectorAll() { return []; },
    createElement() { return makeElement(); },
    body: makeElement(),
    addEventListener() {},
    hidden: false,
  };
  const store = new Map();
  const localStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
  };
  if (seed !== undefined) {
    localStorage.setItem("ashoka-sprint-v1", typeof seed === "string" ? seed : JSON.stringify(seed));
  }
  const context = vm.createContext({
    console,
    document,
    localStorage,
    navigator: { userAgent: "node" },
    Blob,
    URL: { createObjectURL: () => "blob:test", revokeObjectURL() {} },
    setInterval: () => 0,
    clearInterval() {},
    setTimeout,
    clearTimeout,
    confirm: () => true,
    addEventListener() {},
    removeEventListener() {},
    scrollTo() {},
    alert() {},
  });
  context.window = context;
  context.globalThis = context;
  vm.runInContext(`${dataScript}\n${resourceScript}\n${appScript}\n${API}`, context, {
    filename: "Ashoka-Sprint.html",
  });
  return { api: context.__API__, document, context };
}

function validHistoryEntry(overrides = {}) {
  const now = Date.now();
  return {
    id: 1,
    mode: "diagnostic",
    cat: "Mixed",
    ids: [0],
    answers: { 0: 1 },
    flags: {},
    confidence: {},
    pos: 0,
    start: now - 1000,
    deadline: now + 1000,
    duration: 60,
    end: now,
    score: 1,
    timeout: false,
    ...overrides,
  };
}

function blankBackup() {
  return {
    version: 1,
    view: "roadmap",
    day: 3,
    tasks: {},
    history: [],
    active: null,
    essay: null,
    essays: [],
    notes: {},
    logistics: {},
    checks: {},
    rubric: {},
    lastResult: null,
  };
}

test("app boots with the exam hall in the navigation and no external scripts", () => {
  const { api } = loadApp();
  assert.equal(api.blank().version, 1);
  assert.equal(api.doneCount(), 0);
  assert.equal(api.totalCount(), 6);
  assert.doesNotMatch(html, /cloudflare|cdn-cgi/i);
  assert.doesNotMatch(html, /<script[^>]+src=/i);
  assert.match(html, /Content-Security-Policy/);
});

test("validator rejects HTML in history scores", () => {
  const { api } = loadApp();
  const backup = blankBackup();
  backup.history = [validHistoryEntry({ score: "<img src=x onerror=alert(1)>" })];
  assert.throws(() => api.validate(backup), /Invalid score/);
});

test("validator rejects script-breaking essay ids", () => {
  const { api } = loadApp();
  const backup = blankBackup();
  backup.essay = {
    id: "x'];alert(1);//",
    kind: "practice",
    prompt: 0,
    text: "hello",
    deadline: Date.now() + 10000,
    finished: true,
  };
  assert.throws(() => api.validate(backup), /Invalid essay data/);
});

test("validator rejects null and unknown task data", () => {
  const { api } = loadApp();
  assert.throws(() => api.validate({ ...blankBackup(), tasks: null }), /Invalid task data/);
  assert.throws(
    () => api.validate({ ...blankBackup(), tasks: { "3-0": true, bogus: true } }),
    /Invalid task data/
  );
});

test("corrupt localStorage is reset with a recovery notice", () => {
  const { api } = loadApp({ version: 1, view: "roadmap", history: "not-an-array" });
  assert.equal(api.recovered, true);
  assert.deepEqual(Array.from(api.S.history), []);
  assert.equal(api.S.view, "home");
});

test("late mock timeout gives a fresh, usable 30-minute essay", () => {
  const { api } = loadApp();
  const now = Date.now();
  api.S.active = {
    id: now - 1000,
    mode: "mock",
    cat: "Mixed",
    ids: Array.from({ length: 40 }, (_, i) => i),
    answers: {},
    flags: {},
    confidence: {},
    pos: 0,
    start: now - 135 * 60000,
    deadline: now - 45 * 60000,
    duration: 5400,
  };
  api.S.view = "practice";
  api.tick();
  assert.ok(api.S.essay);
  assert.equal(api.S.essay.finished, false);
  assert.equal(api.S.essay.late, true);
  assert.equal(Math.round((api.S.essay.deadline - now) / 60000), 30);
  assert.equal(api.S.history.at(-1).timeout, true);
});

test("on-time mock transition also starts a full essay clock", () => {
  const { api } = loadApp();
  const now = Date.now();
  api.S.active = {
    id: now - 1000,
    mode: "mock",
    cat: "Mixed",
    ids: Array.from({ length: 40 }, (_, i) => i),
    answers: {},
    flags: {},
    confidence: {},
    pos: 0,
    start: now - 90 * 60000,
    deadline: now - 500,
    duration: 5400,
  };
  api.tick();
  assert.ok(api.S.essay);
  assert.equal(api.S.essay.finished, false);
  assert.equal(Math.round((api.S.essay.deadline - now) / 60000), 30);
});

test("progress ignores unknown task keys", () => {
  const { api } = loadApp();
  api.S.tasks = {
    "7-0": true,
    "7-1": true,
    "4-0": true,
    "5-0": true,
    bogus: true,
    "9-9": true,
  };
  assert.equal(api.doneCount(), 2);
  assert.equal(api.totalCount(), 6);
});

test("weakest diagnostic category drives targeted practice", async () => {
  const { api, document } = loadApp();
  const now = Date.now();
  const ids = api.BANK.slice(0, 12).map((q) => q.id);
  const answers = {};
  ids.forEach((id, i) => {
    const item = api.BANK[id];
    answers[i] = item.cat === "Numbers" ? (item.correct + 1) % 4 : item.correct;
  });
  api.S.history = [validHistoryEntry({ ids, answers, score: 9 })];
  assert.equal(api.weakestCat(), "Numbers");
  document.querySelector("#cat").value = "Mixed";
  api.act("target");
  await new Promise((resolve) => setTimeout(resolve, 80));
  assert.equal(api.S.view, "practice");
  assert.equal(document.querySelector("#cat").value, "Numbers");
});

test("mock scoring and essay handoff work end to end", () => {
  const { api } = loadApp();
  api.startQuiz("mock");
  api.S.active.answers = Object.fromEntries(api.MOCKKEY.map((key, i) => [i, key]));
  api.submitQuiz(false);
  assert.equal(api.S.history.at(-1).score, 40);
  assert.equal(api.S.active, null);
  assert.ok(api.S.essay);
  assert.equal(api.S.essay.finished, false);
  assert.equal(Math.round((api.S.essay.deadline - Date.now()) / 60000), 30);
});

test("current state round-trips through the validator", () => {
  const { api } = loadApp();
  api.startQuiz("diagnostic");
  api.S.active.answers[0] = api.BANK[0].correct;
  api.submitQuiz(false);
  const restored = api.validate(JSON.parse(JSON.stringify(api.S)));
  assert.equal(restored.history.length, 1);
  assert.equal(restored.history[0].score, 1);
});

test("offline resource library contains both papers and essay guidance", () => {
  const { api } = loadApp();
  assert.ok(api.RES.paper1.text.length > 5000);
  assert.ok(api.RES.paper2.text.length > 5000);
  assert.match(api.RES.paper1.text, /ANSWER KEY/);
  assert.match(api.RES.paper2.text, /ANSWER KEY/);
  assert.match(api.RES.prompts.text, /minimum of 250 words|at least 250 words/);
  assert.match(api.RES.responses.text, /SAMPLE ESSAY 1/);
  assert.match(api.RES.admissions.text, /no negative marking/);
});

test("resource reader opens and closes offline content", () => {
  const { api, document } = loadApp();
  api.openResource("paper2");
  assert.equal(api.reader, "paper2");
  assert.equal(api.S.view, "resources");
  api.closeResource();
  assert.equal(api.reader, null);
  assert.ok(document);
});

test("shuffle returns a permutation", () => {
  const { api } = loadApp();
  const input = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const output = api.shuffle(input.slice());
  assert.deepEqual(output.slice().sort((a, b) => a - b), input);
});

test("source uses the findLast fallback rather than native findLast", () => {
  assert.doesNotMatch(appScript, /\.findLast\s*\(/);
  assert.match(appScript, /function findLast/);
});

test("Vercel root URL is rewritten to the app", () => {
  const config = JSON.parse(
    fs.readFileSync(path.join(__dirname, "..", "vercel.json"), "utf8")
  );
  assert.ok(
    config.rewrites.some(
      (rule) => rule.source === "/" && rule.destination === "/Ashoka-Sprint.html"
    )
  );
});

test("root index entry point stays identical to the portable app", () => {
  assert.equal(
    fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"),
    fs.readFileSync(path.join(__dirname, "..", "Ashoka-Sprint.html"), "utf8")
  );
});

test("Last 30 roadmap uses six calm moves in exactly 30 minutes", () => {
  const { api, document } = loadApp();
  assert.equal(api.totalCount(), 6);
  assert.equal(
    api.SPRINT_TASKS.reduce((sum, task) => sum + task[1], 0),
    30,
  );
  api.go("roadmap");
  const text = document.querySelector("#app").innerHTML;
  assert.match(text, /Thirty minutes\.<br>Six calm moves\./);
  assert.match(text, /Settle \+ read the rules/);
  assert.match(text, /Maths formula sweep/);
  assert.match(text, /One paragraph rescue/);
  assert.match(text, /Five-card rapid recall/);
  assert.match(text, /Logistics \+ hard stop/);
  assert.match(text, /No full CBT mock/);
  assert.match(text, /Hard stop at 00:00/);
  assert.doesNotMatch(text, /borrow a computer/i);
});

test("official paper pages are embedded and open without a new tab", () => {
  const { api, document } = loadApp();
  assert.equal(api.PAPER_PAGES.paper1.length, 17);
  assert.equal(api.PAPER_PAGES.paper2.length, 18);
  for (const paper of ["paper1", "paper2"]) {
    for (const src of api.PAPER_PAGES[paper]) {
      assert.match(src, /^data:image\/webp;base64,/);
    }
  }
  api.startPaper("paper1");
  assert.equal(api.pendingPaper, "paper1");
  api.beginPaper();
  assert.equal(api.pendingPaper, null);
  assert.equal(api.S.active.mode, "mock");
  assert.equal(api.S.active.paper, "paper1");
  assert.equal(api.S.active.ids.length, 40);
  assert.equal(
    Math.round((api.S.active.deadline - Date.now()) / 60000),
    90,
  );
  api.render();
  const app = document.querySelector("#app").innerHTML;
  assert.match(app, /class="cbt"/);
  assert.match(app, /Question <b>1<\/b> of 40/);
  assert.match(app, /Question Palette/);
  assert.doesNotMatch(app, /PAGE 1 \/ 16/);
  assert.doesNotMatch(app, /target="_blank"/);
  assert.ok(document.body.classList.contains("exam"));
});

test("Paper 1 uses its own official answer key", () => {
  const { api } = loadApp();
  api.startPaper("paper1");
  api.beginPaper();
  api.S.active.answers = Object.fromEntries(
    api.PAPER_KEYS.paper1.map((key, i) => [i, key]),
  );
  api.submitQuiz(false);
  assert.equal(api.S.history.at(-1).paper, "paper1");
  assert.equal(api.S.history.at(-1).score, 40);
  assert.equal(api.S.essay.kind, "mock");
});

test("Paper 2 remains the default mock and keeps its official key", () => {
  const { api } = loadApp();
  api.startQuiz("mock");
  assert.equal(api.S.active.paper, "paper2");
  api.S.active.answers = Object.fromEntries(
    api.PAPER_KEYS.paper2.map((key, i) => [i, key]),
  );
  api.submitQuiz(false);
  assert.equal(api.S.history.at(-1).paper, "paper2");
  assert.equal(api.S.history.at(-1).score, 40);
});

test("question jumps follow the embedded page map", () => {
  const { api } = loadApp();
  api.startPaper("paper1");
  api.beginPaper();
  api.jumpQuestion(6);
  assert.equal(api.S.active.pos, 6);
  assert.equal(api.S.active.page, 4);
  api.jumpQuestion(39);
  assert.equal(api.S.active.page, 16);
  api.startPaper("paper1"); // current exam wins instead of opening a second one
  assert.equal(api.S.view, "exam");
});

test("official question review opens an in-app page viewer", () => {
  const { api, document } = loadApp();
  api.openPaperPage("paper1", 6);
  assert.deepEqual({ ...api.pageViewer }, { paper: "paper1", page: 4 });
  api.render();
  const app = document.querySelector("#app").innerHTML;
  assert.match(app, /role="dialog"/);
  assert.match(app, /data:image\/webp;base64,/);
  assert.doesNotMatch(app, /target="_blank"/);
});

test("legacy 3 Dec state migrates into the two-day plan", () => {
  const { api } = loadApp();
  const legacy = {
    ...blankBackup(),
    day: 3,
    tasks: { "3-0": true, "4-0": true },
    history: [validHistoryEntry()],
  };
  const restored = api.validate(legacy);
  assert.equal(restored.day, 4);
  assert.deepEqual({ ...restored.tasks }, {});
  assert.equal(restored.history.length, 1);
});

test("mock essay has an in-app exit and returns navigation after finishing", () => {
  const { api, document } = loadApp();
  api.startPaper("paper2");
  api.beginPaper();
  api.S.active.answers = Object.fromEntries(
    api.PAPER_KEYS.paper2.map((key, i) => [i, key]),
  );
  api.submitQuiz(false);
  api.render();
  assert.ok(document.body.classList.contains("exam"));
  assert.match(document.querySelector("#app").innerHTML, /Save & exit/);
  api.finishEssay(false);
  api.render();
  assert.equal(document.body.classList.contains("exam"), false);
});

test("Essay Studio teaches a complete beginner with a worked sample", () => {
  const { api, document } = loadApp();
  api.S.view = "essay";
  api.setEssayTab("guide");
  assert.equal(api.essayTab, "guide");
  const app = document.querySelector("#app").innerHTML;
  assert.match(app, /How to write/);
  assert.match(app, /NO EXPERIENCE ASSUMED/);
  assert.match(app, /Point → Explain → Example → Link/);
  assert.match(app, /Five paragraphs, five jobs/);
  assert.match(app, /Sentence starters/);
  assert.match(app, /Schools should prioritise cooperation/);
  assert.ok(api.ESSAY_SAMPLE.paragraphs.length >= 5);
  const words = api.ESSAY_SAMPLE.paragraphs.reduce(
    (n, p) => n + api.wordcount(p.text),
    0,
  );
  assert.ok(words >= 300, `sample should be full length, got ${words}`);
  assert.match(app, /Assistant-written beginner sample/);
  assert.doesNotMatch(app, /target="_blank"/);
  assert.doesNotMatch(app, /<script[^>]+src=/i);
});

test("all ten official prompts have a beginner breakdown", () => {
  const { api, document } = loadApp();
  assert.equal(api.PROMPT_LAB.length, 10);
  assert.equal(new Set(api.PROMPT_LAB.map((p) => p.prompt)).size, 10);
  for (const item of api.PROMPT_LAB) {
    assert.ok(item.prompt.length > 80);
    assert.ok(item.thesis.length > 60);
    assert.ok(item.meaning.length > 40);
    assert.ok(item.examples.length > 40);
    assert.ok(item.objection.length > 40);
    assert.ok(Array.isArray(item.plan) && item.plan.length === 3);
    assert.ok(api.RES.prompts.text.includes(item.prompt.slice(0, 45)));
  }
  api.S.view = "essay";
  api.setGuidePrompt(9);
  api.setEssayTab("prompts");
  const app = document.querySelector("#app").innerHTML;
  assert.match(app, /OFFICIAL SAMPLE 10 OF 10/);
  assert.match(app, /Generative AI and art/);
  assert.match(app, /Example position/);
  assert.match(app, /A three-part outline/);
  assert.doesNotMatch(app, /target="_blank"/);
});

test("prompt breakdown starts a timed essay with the exact official prompt", () => {
  const { api, document } = loadApp();
  api.S.view = "essay";
  api.setGuidePrompt(5);
  api.setEssayTab("prompts");
  api.startEssay(0, api.PROMPT_LAB[5].prompt);
  assert.equal(api.essayTab, "write");
  assert.equal(api.S.essay.customPrompt, api.PROMPT_LAB[5].prompt);
  assert.equal(api.essayPromptText(api.S.essay), api.PROMPT_LAB[5].prompt);
  assert.equal(Math.round((api.S.essay.deadline - Date.now()) / 60000), 30);
  api.render();
  const app = document.querySelector("#app").innerHTML;
  assert.match(app, /OFFICIAL SAMPLE PROMPT · TIMED PRACTICE/);
  assert.match(app, /Graffiti/);
  const restored = api.validate(JSON.parse(JSON.stringify(api.S)));
  assert.equal(restored.essay.customPrompt, api.PROMPT_LAB[5].prompt);
});

test("validator rejects malformed custom essay prompts", () => {
  const { api } = loadApp();
  const base = {
    ...blankBackup(),
    essay: {
      id: 1,
      kind: "practice",
      prompt: 0,
      customPrompt: "Valid prompt",
      text: "",
      deadline: Date.now() + 1000,
      finished: false,
    },
  };
  assert.equal(
    api.validate(base).essay.customPrompt,
    "Valid prompt",
  );
  assert.throws(
    () => api.validate({ ...base, essay: { ...base.essay, customPrompt: "" } }),
    /Invalid essay prompt/,
  );
  assert.throws(
    () =>
      api.validate({
        ...base,
        essay: { ...base.essay, customPrompt: "x".repeat(2001) },
      }),
    /Invalid essay prompt/,
  );
});

test("timed mock keeps the essay focused without teaching tabs", () => {
  const { api, document } = loadApp();
  api.startPaper("paper2");
  api.beginPaper();
  api.S.active.answers = Object.fromEntries(
    api.PAPER_KEYS.paper2.map((key, i) => [i, key]),
  );
  api.submitQuiz(false);
  api.setEssayTab("guide");
  api.render();
  const app = document.querySelector("#app").innerHTML;
  assert.doesNotMatch(app, /Essay studio sections/);
  assert.match(app, /Save & exit/);
});


test("exam hall is a separate CBT destination with both official papers", () => {
  const { api, document } = loadApp();
  api.S.view = "exam";
  api.render();
  const app = document.querySelector("#app").innerHTML;
  assert.match(document.querySelector("#nav").innerHTML, /Exam hall/);
  assert.match(app, /A real test\./);
  assert.match(app, /Not a PDF viewer/);
  assert.match(app, /Enter Paper 1/);
  assert.match(app, /Enter Paper 2/);
  assert.doesNotMatch(app, /target="_blank"/);
});

test("exam instructions precede the clock and the CBT screen shows one question", () => {
  const { api, document } = loadApp();
  api.startPaper("paper1");
  assert.equal(api.S.view, "exam");
  api.render();
  let app = document.querySelector("#app").innerHTML;
  assert.match(app, /General Instructions/);
  assert.match(app, /I am ready to begin/);
  assert.match(app, /90/);
  assert.match(app, /40/);
  assert.equal(api.S.active, null);

  api.beginPaper();
  api.render();
  app = document.querySelector("#app").innerHTML;
  assert.match(app, /class="cbt"/);
  assert.match(app, /Question <b>1<\/b> of 40/);
  assert.match(app, /TOP view/);
  assert.match(app, /role="radiogroup"/);
  assert.match(app, /Save &amp; Next/);
  assert.match(app, /Mark for Review &amp; Next/);
  assert.match(app, /Clear Response/);
  assert.match(app, /Submit Test/);
  assert.match(app, /A\.<\/span>/);
  assert.doesNotMatch(app, /PAGE 1 \/ 16/);
  assert.equal((app.match(/class="cbt-stem"/g) || []).length, 1);
});

test("CBT answer, review, clear and palette states are tracked", () => {
  const { api, document } = loadApp();
  api.startPaper("paper2");
  api.beginPaper();
  api.answer(2);
  assert.equal(api.S.active.answers[0], 2);
  assert.equal(api.S.active.seen[0], true);
  api.saveNext();
  assert.equal(api.S.active.pos, 1);
  assert.equal(api.S.active.seen[1], true);
  api.markReviewNext();
  assert.equal(api.S.active.flags[1], true);
  assert.equal(api.S.active.pos, 2);
  api.answer(1);
  api.clearAnswer();
  assert.equal(api.S.active.answers[2], undefined);
  api.jumpQuestion(0);
  api.render();
  const app = document.querySelector("#app").innerHTML;
  assert.match(app, /answered/);
  assert.match(app, /review/);
  assert.match(app, /Not answered/);
  assert.match(app, /Question <b>1<\/b> of 40/);
});

test("all 80 CBT questions and 25 official figure crops are embedded", () => {
  const { api } = loadApp();
  let figures = 0;
  for (const paper of ["paper1", "paper2"]) {
    assert.equal(api.PAPER_QUESTIONS[paper].length, 40);
    for (const item of api.PAPER_QUESTIONS[paper]) {
      assert.ok(item.q.length > 15);
      assert.equal(item.options.length, 4);
      assert.ok(item.options.every((option) => option.length > 0));
    }
    for (const crops of Object.values(api.PAPER_FIGURES[paper])) {
      figures += crops.length;
      for (const src of crops) {
        assert.match(src, /^data:image\/webp;base64,/);
      }
    }
  }
  assert.equal(figures, 25);
});

test("recent exam review returns to the saved in-app result", () => {
  const { api } = loadApp();
  const entry = validHistoryEntry({
    id: 7788,
    mode: "mock",
    paper: "paper1",
    ids: Array.from({ length: 40 }, (_, i) => i),
    answers: { 0: apiSafeKey(0) },
    score: 1,
    end: Date.now(),
  });
  api.S.history.push(entry);
  api.S.view = "exam";
  api.reviewMock(7788);
  assert.equal(api.S.lastResult, 7788);
  assert.equal(api.S.view, "practice");
});

function apiSafeKey(i) {
  return i % 4;
}

test("a complete CBT paper flows into the essay and back to review", () => {
  const { api, document } = loadApp();
  api.startPaper("paper1");
  api.beginPaper();
  for (let i = 0; i < 40; i++) {
    if (i === 7 || i === 23 || i === 36) api.jumpQuestion(i);
    api.answer(api.PAPER_KEYS.paper1[i]);
    if (i === 12) api.markReviewNext();
    else api.saveNext();
  }
  assert.equal(api.S.active.pos, 39);
  assert.equal(Object.keys(api.S.active.answers).length, 40);
  api.submitQuiz(false);
  assert.equal(api.S.active, null);
  assert.equal(api.S.history.at(-1).score, 40);
  assert.equal(api.S.essay.kind, "mock");
  assert.equal(api.S.view, "essay");
  api.finishEssay(false);
  api.render();
  assert.equal(api.S.essay.finished, true);
  assert.equal(document.body.classList.contains("exam"), false);
});

test("a legacy active mock resumes in the CBT with its current question visited", () => {
  const { api } = loadApp();
  const now = Date.now();
  const legacy = {
    ...blankBackup(),
    active: {
      id: now - 1000,
      mode: "mock",
      paper: "paper1",
      cat: "Mixed",
      ids: Array.from({ length: 40 }, (_, i) => i),
      answers: { 0: 1 },
      flags: {},
      confidence: {},
      pos: 6,
      page: 4,
      start: now - 10000,
      deadline: now + 5000000,
      duration: 5400,
    },
  };
  const restored = api.validate(legacy);
  assert.equal(restored.active.pos, 6);
  assert.equal(restored.active.seen[6], true);
  assert.equal(restored.active.seen[0], undefined);
});

test("maths lab has 30 checked exam-level questions across four skill areas", () => {
  const { api } = loadApp();
  assert.equal(api.MATH_BANK.length, 30);
  assert.deepEqual(
    Array.from(new Set(api.MATH_BANK.map((q) => q.cat))).sort(),
    ["Algebra", "Data", "Geometry", "Numbers"],
  );
  api.MATH_BANK.forEach((q, i) => {
    assert.equal(q.id, i);
    assert.equal(q.options.length, 4);
    assert.ok(q.correct >= 0 && q.correct <= 3);
    assert.ok(q.level >= 2 && q.level <= 3);
    assert.ok(q.q.length > 30 && q.hint.length > 10 && q.explain.length > 20);
    assert.doesNotMatch(q.explain, /Wait:|options therefore need correction/);
  });
});

test("maths diagnostic persists, adapts and produces a useful battle report", () => {
  const { api, document } = loadApp();
  api.startMath("diagnostic");
  assert.equal(api.S.view, "practice");
  assert.equal(api.S.active.mathKind, "diagnostic");
  assert.equal(api.S.active.cat, "Maths");
  assert.equal(api.S.active.ids.length, 10);
  assert.equal(new Set(api.S.active.ids).size, 10);
  assert.ok(api.S.active.ids.every((id) => id >= api.BANK.length));
  const restored = api.validate(JSON.parse(JSON.stringify(api.S)));
  assert.equal(restored.active.mathKind, "diagnostic");
  assert.equal(restored.active.cat, "Maths");

  for (let pos = 0; api.S.active && pos < api.S.active.ids.length; pos++) {
    const q = api.S.active;
    const item = api.bankItem(q.ids[q.pos]);
    api.answerMath(item.correct);
    assert.equal(q.answers[q.pos], item.correct);
    if (pos === 0) {
      api.setMathConfidence(true);
      assert.equal(q.confidence[0], true);
    }
    api.render();
    assert.match(document.querySelector("#app").innerHTML, /Clean hit/);
    api.nextMath();
  }
  const result = api.S.history.at(-1);
  assert.equal(result.mathKind, "diagnostic");
  assert.equal(result.score, 10);
  assert.equal(result.mathLevel, 3);
  assert.equal(api.S.active, null);
  api.render();
  const report = document.querySelector("#app").innerHTML;
  assert.match(report, /MATHS SCAN REPORT/);
  assert.match(report, /10\/10/);
  assert.match(report, /Best clean streak: 10/);
  assert.match(report, /Review every method/);
});

test("paragraph repair replaces the immediate full-essay burden", () => {
  const { api, document } = loadApp();
  api.S.view = "essay";
  api.render();
  let app = document.querySelector("#app").innerHTML;
  assert.match(app, /NO FULL ESSAY/);
  assert.match(app, /Find the crack/);
  assert.doesNotMatch(app, /Start 30-minute essay/);
  const drill = api.REPAIR_DRILLS[0];
  api.answerRepair(drill.correct);
  api.render();
  app = document.querySelector("#app").innerHTML;
  assert.match(app, /CLEAN DIAGNOSIS/);
  assert.match(app, /A STRONGER MOVE/);
  api.moveRepair(1);
  assert.equal(api.repairIndex, 1);
});

test("active recall schedules missed cards sooner and awards mastery", () => {
  const { api, document } = loadApp();
  api.S.view = "learn";
  api.render();
  assert.match(document.querySelector("#app").innerHTML, /ANSWER BEFORE FLIPPING/);
  api.revealRecall();
  assert.equal(api.recallFlipped, true);
  api.render();
  assert.match(document.querySelector("#app").innerHTML, /CHECK YOUR RECALL/);
  api.rateRecall(true);
  assert.equal(api.S.recall.r0, 1);
  assert.equal(api.recallIndex, 1);
  const restored = api.validate(JSON.parse(JSON.stringify(api.S)));
  assert.equal(restored.recall.r0, 1);
});

test("AI coach works offline, preserves key confidentiality and escapes messages", () => {
  const { api, document } = loadApp();
  assert.equal(api.ai.key, "");
  const next = api.localCoach("What is my best next move?");
  assert.match(next, /Settle \+ read the rules/);
  api.ai.messages.push({ role: "user", content: '<img src=x onerror="alert(1)">' });
  api.S.view = "ai";
  api.render();
  const app = document.querySelector("#app").innerHTML;
  assert.match(app, /BUILT-IN COACH/);
  assert.match(app, /GROQ CONNECTED|works offline/i);
  assert.doesNotMatch(app, /<img src=x onerror/);
  assert.match(app, /&lt;img src=x onerror/);
  assert.doesNotMatch(JSON.stringify(api.S), /ashoka-groq-key/);
});

test("final sheet consolidates rules, maths, essay pacing and logistics", () => {
  const { api, document } = loadApp();
  api.S.view = "resources";
  api.render();
  const app = document.querySelector("#app").innerHTML;
  assert.match(app, /Only what you/);
  assert.match(app, /90 min/);
  assert.match(app, /No calculator/);
  assert.match(app, /CI − SI · 3 years/);
  assert.match(app, /30-minute essay recipe/);
  assert.match(app, /Centre rules worth remembering/);
  assert.match(app, /OFFICIAL ORIGINALS/);
});

test("every destination renders without errors in the compressed app", () => {
  const { api, document } = loadApp();
  for (const view of [
    "roadmap",
    "practice",
    "exam",
    "essay",
    "learn",
    "ai",
    "mistakes",
    "resources",
  ]) {
    api.S.view = view;
    api.render();
    assert.ok(document.querySelector("#app").innerHTML.length > 500, view);
  }
});

test("optional Groq request goes only to the allowed endpoint and keeps the key out of app data", async () => {
  const { api, context, document } = loadApp();
  const calls = [];
  context.fetch = async (url, options) => {
    calls.push({ url, options });
    return {
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: '<script>alert("xss")</script>Use one hint, then answer.',
            },
          },
        ],
      }),
    };
  };
  api.setAIKey("gsk_test_secret_do_not_export");
  api.S.view = "ai";
  api.render();
  assert.match(document.querySelector("#app").innerHTML, /GROQ CONNECTED/);
  document.querySelector("#aiInput").value = "Give me one hint.";
  await api.sendAI();
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.groq.com/openai/v1/chat/completions");
  assert.equal(
    calls[0].options.headers.Authorization,
    "Bearer gsk_test_secret_do_not_export",
  );
  assert.doesNotMatch(calls[0].options.body, /gsk_test_secret/);
  assert.doesNotMatch(JSON.stringify(api.S), /gsk_test_secret/);
  api.render();
  const app = document.querySelector("#app").innerHTML;
  assert.match(app, /Use one hint, then answer/);
  assert.doesNotMatch(app, /<script>alert\("xss"\)/);
  assert.match(app, /&lt;script&gt;alert/);
});

test("Groq connection test verifies the pasted key and selected model", async () => {
  const { api, context, document } = loadApp();
  const calls = [];
  context.fetch = async (url, options) => {
    calls.push({ url, options });
    return {
      ok: true,
      json: async () => ({ data: [{ id: api.AI_MODELS[0] }] }),
    };
  };
  api.setAIKey("gsk_test_connection_secret");
  api.S.view = "ai";
  api.render();
  assert.match(document.querySelector("#app").innerHTML, /Test connection/);
  await api.testAIConnection();
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.groq.com/openai/v1/models");
  assert.equal(
    calls[0].options.headers.Authorization,
    "Bearer gsk_test_connection_secret",
  );
  assert.equal(api.ai.connection, "verified");
  assert.match(
    document.querySelector("#app").innerHTML,
    /GROQ CONNECTION VERIFIED/,
  );
  assert.doesNotMatch(JSON.stringify(api.S), /gsk_test_connection_secret/);
});

test("colour quest HUD, quest map and rewards render without changing task count", () => {
  const { api, document } = loadApp();
  api.go("roadmap");
  const hud = document.querySelector("#gameHud").innerHTML;
  assert.match(hud, /LVL 1/);
  assert.match(hud, /🐣/);
  assert.match(hud, /🔥 0/);
  const app = document.querySelector("#app").innerHTML;
  assert.equal((app.match(/class="quest-step/g) || []).length, 6);
  assert.match(app, /quest-marker/);
  assert.match(app, /--quest:/);
  api.toggleTask(0, true);
  assert.equal(api.doneCount(), 1);
  assert.equal(api.totalCount(), 6);
  assert.ok(document.querySelector("#fx").innerHTML !== undefined);
});

test("maths and recall interactions expose hit feedback and XP rewards", () => {
  const { api, document } = loadApp();
  api.startMath("boss");
  api.render();
  let app = document.querySelector("#app").innerHTML;
  assert.match(app, /👾/);
  assert.match(app, /BOSS HP/);
  const item = api.bankItem(api.S.active.ids[api.S.active.pos]);
  api.answerMath(item.correct);
  app = document.querySelector("#app").innerHTML;
  assert.match(app, /math-card hit/);
  assert.match(app, /boss-face hit/);
  api.S.view = "learn";
  api.revealRecall();
  api.rateRecall(true);
  assert.equal(api.S.recall.r0, 1);
});

test("home is a focused Last 30 landing page with essentials and navigation", () => {
  const { api, document } = loadApp();
  assert.equal(api.S.view, "home");
  const app = document.querySelector("#app").innerHTML;
  assert.match(app, /Last 30 minutes\./);
  assert.match(app, /ONLY THE ESSENTIALS/);
  assert.match(app, /Maths formula sweep/);
  assert.match(app, /Reasoning \+ pacing/);
  assert.match(app, /One paragraph rescue/);
  assert.match(app, /Five-card rapid recall/);
  assert.match(app, /No new mock/);
  assert.match(app, /No full essay/);
  assert.equal((app.match(/class="mode-card/g) || []).length, 4);
  assert.match(app, /class="back-btn"[^>]*disabled/);
  const nav = document.querySelector("#nav").innerHTML;
  assert.match(nav, /Home/);
  assert.match(nav, /Last 30/);
});

test("back returns through in-app pages before closing overlays", () => {
  const { api } = loadApp();
  api.go("resources");
  api.openResource("admissions");
  assert.equal(api.S.view, "resources");
  assert.ok(api.reader);
  api.goBack();
  assert.equal(api.reader, null);
  assert.equal(api.S.view, "resources");
  api.goBack();
  assert.equal(api.S.view, "home");
  api.go("roadmap");
  api.go("practice");
  api.go("exam");
  api.goBack();
  assert.equal(api.S.view, "practice");
  api.goBack();
  assert.equal(api.S.view, "roadmap");
});

test("active CBT and timed essay expose safe back controls", () => {
  const { api, document } = loadApp();
  api.go("exam");
  api.startPaper("paper2");
  let app = document.querySelector("#app").innerHTML;
  assert.match(app, /← Back to exam hall/);
  api.beginPaper();
  app = document.querySelector("#app").innerHTML;
  assert.match(app, /← Back \/ Exit/);
  assert.match(app, /timer continues/);
});


test("Last 30 timer starts once, persists and restarts explicitly", () => {
  const { api } = loadApp();
  api.beginLast30();
  assert.equal(api.S.view, "roadmap");
  assert.ok(api.S.last30);
  assert.equal(api.S.last30.deadline - api.S.last30.start, 30 * 60000);
  assert.equal(api.S.last30.finished, false);
  const original = api.S.last30.deadline;
  api.beginLast30();
  assert.equal(api.S.last30.deadline, original);
  const clean = api.validate(JSON.parse(JSON.stringify(api.S)));
  assert.equal(clean.last30.deadline, original);
  api.restartLast30();
  assert.ok(api.S.last30.deadline >= original);
});

test("Last 30 rapid recall stops after exactly five cards", () => {
  const { api, document } = loadApp();
  api.startLast30Recall();
  assert.equal(api.S.view, "learn");
  assert.match(document.querySelector("#app").innerHTML, /CARD 1 \/ 5/);
  for (let i = 0; i < 5; i++) {
    api.revealRecall();
    api.rateRecall(i % 2 === 0);
  }
  assert.equal(api.recallIndex, 5);
  assert.equal(api.S.view, "roadmap");
});

test("Last 30 actions open the intended final sheet sections", () => {
  const { api } = loadApp();
  api.act("last30maths");
  assert.equal(api.S.view, "resources");
  api.act("last30reasoning");
  assert.equal(api.S.view, "resources");
  api.act("last30logistics");
  assert.equal(api.S.view, "resources");
});
