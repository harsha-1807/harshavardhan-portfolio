import { test } from "node:test";
import assert from "node:assert/strict";
import { answer, suggestionsFor, type SectionId } from "./brain";

const SECTIONS: SectionId[] = ["top", "about", "experience", "projects", "skills", "contact"];

test("projects question scrolls to projects and names a project", () => {
  const r = answer("show me your projects");
  assert.equal(r.scrollTo, "projects");
  assert.match(r.text, /BRD Agent/);
});

test("stack question scrolls to skills", () => {
  assert.equal(answer("what's your stack?").scrollTo, "skills");
});

test("work history mentions Morgan Stanley", () => {
  assert.match(answer("where have you worked").text, /Morgan Stanley/);
});

test("reach question scrolls to contact", () => {
  assert.equal(answer("how do I reach you").scrollTo, "contact");
});

test("resume question links the PDF", () => {
  assert.equal(answer("download resume").href, "/Harshavardhan_SR_SDE_Resume.pdf");
});

test("empty or unknown input gets a non-empty fallback", () => {
  for (const q of ["", "   ", "asdfgh"]) assert.ok(answer(q).text.length > 0);
});

test("every suggestion chip gets a real answer, not the fallback", () => {
  const fallback = answer("asdfgh").text;
  for (const s of SECTIONS) {
    const chips = suggestionsFor(s);
    assert.ok(chips.length >= 3 && chips.length <= 4, `${s} has ${chips.length} chips`);
    for (const c of chips) assert.notEqual(answer(c).text, fallback, `chip "${c}" fell back`);
  }
});

test("short keywords match whole words only", () => {
  // "yo" must not match "your", "hi" must not match "history"
  assert.notEqual(answer("your history").scrollTo, "top");
});
