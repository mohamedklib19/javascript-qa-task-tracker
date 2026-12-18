"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Core = require("../js/core.js");

const sample = [
  Core.normalizeTask({ id: "1", title: "مراجعة ردود عربية", category: "ai-response", priority: "high", status: "review", due: "2026-12-20", notes: "دقة ونبرة" }),
  Core.normalizeTask({ id: "2", title: "Video caption review", category: "video-image", priority: "low", status: "done", due: "2026-12-10", notes: "" }),
  Core.normalizeTask({ id: "3", title: "فحص صوت مصري", category: "audio", priority: "medium", status: "todo", due: "2026-12-18", notes: "ضوضاء" })
];

test("validateTask rejects empty and short titles", () => {
  assert.equal(Core.validateTask({ title: "" }).title, "required");
  assert.equal(Core.validateTask({ title: "ab" }).title, "too-short");
  assert.deepEqual(Core.validateTask({ title: "Valid title", status: "todo", priority: "high" }), {});
  assert.equal(Core.validateTask({ title: "Valid", status: "nope" }).status, "invalid");
  assert.equal(Core.validateTask({ title: "Valid", due: "20/12/2026" }).due, "invalid");
});

test("normalizeTask trims and defaults invalid enum values", () => {
  const task = Core.normalizeTask({ title: "  مهمة  ", priority: "urgent", status: "??" });
  assert.equal(task.title, "مهمة");
  assert.equal(task.priority, "medium");
  assert.equal(task.status, "todo");
  assert.ok(task.id);
});

test("filterTasks matches search text, status and category", () => {
  assert.equal(Core.filterTasks(sample, { search: "caption" }).length, 1);
  assert.equal(Core.filterTasks(sample, { search: "ضوضاء" }).length, 1);
  assert.equal(Core.filterTasks(sample, { status: "done" }).length, 1);
  assert.equal(Core.filterTasks(sample, { category: "audio" }).length, 1);
  assert.equal(Core.filterTasks(sample, { status: "all", category: "all", search: "" }).length, 3);
});

test("sortTasks orders by due date and priority", () => {
  assert.deepEqual(Core.sortTasks(sample, "due").map((t) => t.id), ["2", "3", "1"]);
  assert.deepEqual(Core.sortTasks(sample, "priority").map((t) => t.id), ["1", "3", "2"]);
});

test("computeStats counts done, review, overdue and completion", () => {
  const stats = Core.computeStats(sample, "2026-12-19");
  assert.deepEqual(stats, { total: 3, done: 1, review: 1, overdue: 1, completion: 33 });
  assert.equal(Core.computeStats([], "2026-12-19").completion, 0);
});

test("isOverdue ignores completed and undated tasks", () => {
  assert.equal(Core.isOverdue(sample[1], "2026-12-19"), false);
  assert.equal(Core.isOverdue({ status: "todo", due: "" }, "2026-12-19"), false);
  assert.equal(Core.isOverdue(sample[2], "2026-12-19"), true);
});

test("tasksToCsv escapes commas, quotes and keeps Arabic with BOM", () => {
  const csv = Core.tasksToCsv([
    Core.normalizeTask({ id: "9", title: 'مراجعة "خاصة", دفعة 1', notes: "سطر\nجديد" })
  ]);
  assert.ok(csv.startsWith("\ufeffid,title,category"));
  assert.ok(csv.includes('"مراجعة ""خاصة"", دفعة 1"'));
  assert.ok(csv.includes('"سطر\nجديد"'));
});
