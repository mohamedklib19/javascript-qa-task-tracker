/* Pure logic for the QA Task Tracker — shared by the browser app and Node tests. */
(function (global) {
  "use strict";

  var STATUSES = ["todo", "in-progress", "review", "done"];
  var PRIORITIES = ["high", "medium", "low"];
  var PRIORITY_WEIGHT = { high: 0, medium: 1, low: 2 };

  function validateTask(input) {
    var errors = {};
    var title = (input.title || "").trim();
    if (!title) errors.title = "required";
    else if (title.length < 3) errors.title = "too-short";
    else if (title.length > 120) errors.title = "too-long";
    if (input.status && STATUSES.indexOf(input.status) === -1) errors.status = "invalid";
    if (input.priority && PRIORITIES.indexOf(input.priority) === -1) errors.priority = "invalid";
    if (input.due && !/^\d{4}-\d{2}-\d{2}$/.test(input.due)) errors.due = "invalid";
    return errors;
  }

  function normalizeTask(input, now) {
    return {
      id: input.id || "t-" + (now || Date.now()) + "-" + Math.random().toString(36).slice(2, 8),
      title: (input.title || "").trim(),
      category: input.category || "other",
      language: input.language || "arabic",
      priority: PRIORITIES.indexOf(input.priority) > -1 ? input.priority : "medium",
      status: STATUSES.indexOf(input.status) > -1 ? input.status : "todo",
      due: input.due || "",
      notes: (input.notes || "").trim(),
      createdAt: input.createdAt || new Date(now || Date.now()).toISOString(),
      updatedAt: new Date(now || Date.now()).toISOString()
    };
  }

  function isOverdue(task, today) {
    if (!task.due || task.status === "done") return false;
    var t = today || new Date().toISOString().slice(0, 10);
    return task.due < t;
  }

  function filterTasks(tasks, filters) {
    var q = (filters.search || "").trim().toLowerCase();
    return tasks.filter(function (task) {
      if (filters.status && filters.status !== "all" && task.status !== filters.status) return false;
      if (filters.category && filters.category !== "all" && task.category !== filters.category) return false;
      if (q) {
        var hay = (task.title + " " + (task.notes || "")).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function sortTasks(tasks, sortBy) {
    var list = tasks.slice();
    if (sortBy === "priority") {
      list.sort(function (a, b) {
        return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority] ||
          String(a.due || "9999").localeCompare(String(b.due || "9999"));
      });
    } else if (sortBy === "newest") {
      list.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
    } else if (sortBy === "title") {
      list.sort(function (a, b) { return a.title.localeCompare(b.title); });
    } else { // due: earliest first, undated last
      list.sort(function (a, b) {
        return String(a.due || "9999-12-31").localeCompare(String(b.due || "9999-12-31")) ||
          PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      });
    }
    return list;
  }

  function computeStats(tasks, today) {
    var done = 0, review = 0, overdue = 0;
    tasks.forEach(function (task) {
      if (task.status === "done") done++;
      if (task.status === "review") review++;
      if (isOverdue(task, today)) overdue++;
    });
    return {
      total: tasks.length,
      done: done,
      review: review,
      overdue: overdue,
      completion: tasks.length ? Math.round((done / tasks.length) * 100) : 0
    };
  }

  function csvEscape(value) {
    var s = String(value == null ? "" : value);
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function tasksToCsv(tasks) {
    var header = ["id", "title", "category", "language", "priority", "status", "due", "notes", "createdAt", "updatedAt"];
    var lines = [header.join(",")];
    tasks.forEach(function (task) {
      lines.push(header.map(function (key) { return csvEscape(task[key]); }).join(","));
    });
    return "\ufeff" + lines.join("\r\n"); // BOM so Excel reads Arabic correctly
  }

  var api = {
    STATUSES: STATUSES, PRIORITIES: PRIORITIES,
    validateTask: validateTask, normalizeTask: normalizeTask,
    isOverdue: isOverdue, filterTasks: filterTasks,
    sortTasks: sortTasks, computeStats: computeStats,
    csvEscape: csvEscape, tasksToCsv: tasksToCsv
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.QaCore = api;
})(typeof window !== "undefined" ? window : globalThis);
