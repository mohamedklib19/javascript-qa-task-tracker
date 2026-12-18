/* QA Task Tracker — browser UI. Pure logic lives in core.js (window.QaCore). */
(function () {
  "use strict";
  var Core = window.QaCore;
  var STORAGE_KEY = "qa-task-tracker.v1";
  var LANG_KEY = "qa-task-tracker.lang";

  var I18N = {
    ar: {
      skip: "تخطَّ إلى المحتوى", appTitle: "متتبع مهام مراجعة المحتوى",
      appSub: "تنظيم مهام التقييم والمراجعة بالعربية والإنجليزية",
      exportCsv: "تصدير CSV", clearDone: "حذف المكتملة",
      total: "إجمالي المهام", done: "مكتملة", inReview: "قيد المراجعة",
      overdue: "متأخرة", completion: "نسبة الإنجاز",
      addTask: "إضافة مهمة مراجعة", editTask: "تعديل المهمة",
      title: "عنوان المهمة *", category: "النوع", language: "لغة المحتوى",
      priority: "الأولوية", status: "الحالة", due: "تاريخ الاستحقاق", notes: "ملاحظات",
      catAi: "تقييم ردود AI", catVideo: "مراجعة فيديو/صورة", catAudio: "جودة صوت وتفريغ",
      catDoc: "مراجعة مستندات", catData: "بيانات وExcel", catOther: "أخرى",
      langAr: "العربية", langEn: "الإنجليزية", langBoth: "العربية والإنجليزية",
      priHigh: "عالية", priMed: "متوسطة", priLow: "منخفضة",
      stTodo: "لم تبدأ", stProg: "جارية", stReview: "قيد المراجعة", stDone: "مكتملة",
      add: "إضافة المهمة", save: "حفظ التعديل", cancel: "إلغاء التعديل",
      tasks: "المهام", search: "بحث", all: "الكل", sort: "الترتيب",
      sortDue: "الأقرب استحقاقًا", sortPri: "الأعلى أولوية", sortNew: "الأحدث", sortTitle: "العنوان",
      empty: "لا توجد مهام مطابقة. جرّب تغيير البحث أو عوامل التصفية.",
      footer: "تُحفظ البيانات محليًا في متصفحك (localStorage) ولا تُرسل إلى أي خادم.",
      edit: "تعديل", remove: "حذف", markDone: "إنهاء", reopen: "إعادة فتح",
      dueOn: "الاستحقاق", overdueBadge: "متأخرة",
      titleRequired: "اكتب عنوانًا للمهمة (3 أحرف على الأقل).",
      added: "تمت إضافة المهمة", saved: "تم حفظ التعديل", deleted: "تم حذف المهمة",
      cleared: "تم حذف المهام المكتملة", exported: "تم تصدير ملف CSV",
      confirmDelete: "حذف هذه المهمة نهائيًا؟",
      showing: function (n, total) { return "عرض " + n + " من " + total; }
    },
    en: {
      skip: "Skip to content", appTitle: "Content QA Task Tracker",
      appSub: "Organize Arabic and English evaluation & review tasks",
      exportCsv: "Export CSV", clearDone: "Clear completed",
      total: "Total tasks", done: "Completed", inReview: "In review",
      overdue: "Overdue", completion: "Completion",
      addTask: "Add a review task", editTask: "Edit task",
      title: "Task title *", category: "Type", language: "Content language",
      priority: "Priority", status: "Status", due: "Due date", notes: "Notes",
      catAi: "AI response evaluation", catVideo: "Video / image review", catAudio: "Audio QC & transcription",
      catDoc: "Document review", catData: "Data & Excel", catOther: "Other",
      langAr: "Arabic", langEn: "English", langBoth: "Arabic & English",
      priHigh: "High", priMed: "Medium", priLow: "Low",
      stTodo: "To do", stProg: "In progress", stReview: "In review", stDone: "Done",
      add: "Add task", save: "Save changes", cancel: "Cancel edit",
      tasks: "Tasks", search: "Search", all: "All", sort: "Sort by",
      sortDue: "Earliest due", sortPri: "Highest priority", sortNew: "Newest", sortTitle: "Title",
      empty: "No matching tasks. Try changing the search or filters.",
      footer: "Data is stored locally in your browser (localStorage) and never sent to a server.",
      edit: "Edit", remove: "Delete", markDone: "Mark done", reopen: "Reopen",
      dueOn: "Due", overdueBadge: "Overdue",
      titleRequired: "Enter a task title (at least 3 characters).",
      added: "Task added", saved: "Changes saved", deleted: "Task deleted",
      cleared: "Completed tasks cleared", exported: "CSV exported",
      confirmDelete: "Delete this task permanently?",
      showing: function (n, total) { return "Showing " + n + " of " + total; }
    }
  };

  var lang = localStorage.getItem(LANG_KEY) || "ar";
  var tasks = load();
  var editingId = null;

  var $ = function (id) { return document.getElementById(id); };
  var form = $("taskForm");

  function t(key) { return I18N[lang][key] || key; }

  function seed() {
    var today = new Date();
    var iso = function (offset) {
      var d = new Date(today); d.setDate(d.getDate() + offset);
      return d.toISOString().slice(0, 10);
    };
    return [
      Core.normalizeTask({ title: "مراجعة ردود عربية — مقارنة ردين مع التعليل", category: "ai-response", language: "arabic", priority: "high", status: "review", due: iso(1), notes: "معايير: اتباع التعليمات، الدقة، النبرة، السلامة." }),
      Core.normalizeTask({ title: "Video caption & artifact review — batch 4", category: "video-image", language: "english", priority: "medium", status: "in-progress", due: iso(3), notes: "Check on-screen text timing and visual artifacts." }),
      Core.normalizeTask({ title: "فحص جودة صوت مصري ومطابقة النص", category: "audio", language: "arabic", priority: "high", status: "todo", due: iso(-1), notes: "ضوضاء، قصّ، تداخل أصوات، أخطاء تفريغ." }),
      Core.normalizeTask({ title: "تنظيف بيانات Excel ولوحة متابعة", category: "data", language: "both", priority: "low", status: "done", due: iso(-2), notes: "إزالة تكرار وتوحيد صيغ التواريخ والعملات." })
    ];
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) { var parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; }
    } catch (e) { /* corrupted storage -> reseed */ }
    return seed();
  }

  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }

  function toast(message) {
    var el = $("toast");
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  function applyLanguage() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var value = t(el.getAttribute("data-i18n"));
      if (typeof value === "string") el.textContent = value;
    });
    $("langToggle").textContent = lang === "ar" ? "English" : "العربية";
    $("formTitle").textContent = editingId ? t("editTask") : t("addTask");
    $("submitBtn").textContent = editingId ? t("save") : t("add");
    render();
  }

  function badge(text, cls) {
    var span = document.createElement("span");
    span.className = "badge" + (cls ? " " + cls : "");
    span.textContent = text;
    return span;
  }

  function categoryLabel(v) {
    return { "ai-response": t("catAi"), "video-image": t("catVideo"), audio: t("catAudio"),
             document: t("catDoc"), data: t("catData"), other: t("catOther") }[v] || v;
  }
  function statusLabel(v) {
    return { todo: t("stTodo"), "in-progress": t("stProg"), review: t("stReview"), done: t("stDone") }[v] || v;
  }
  function priorityLabel(v) {
    return { high: t("priHigh"), medium: t("priMed"), low: t("priLow") }[v] || v;
  }
  function languageLabel(v) {
    return { arabic: t("langAr"), english: t("langEn"), both: t("langBoth") }[v] || v;
  }

  function render() {
    var stats = Core.computeStats(tasks);
    $("statTotal").textContent = stats.total;
    $("statDone").textContent = stats.done;
    $("statReview").textContent = stats.review;
    $("statOverdue").textContent = stats.overdue;
    $("statPct").textContent = stats.completion + "%";
    $("progressFill").style.width = stats.completion + "%";
    $("progressBar").setAttribute("aria-valuenow", stats.completion);

    var visible = Core.sortTasks(Core.filterTasks(tasks, {
      search: $("search").value,
      status: $("filterStatus").value,
      category: $("filterCategory").value
    }), $("sortBy").value);

    $("visibleCount").textContent = t("showing")(visible.length, tasks.length);
    $("emptyState").hidden = visible.length > 0;

    var list = $("taskList");
    list.innerHTML = "";
    visible.forEach(function (task) {
      var li = document.createElement("li");
      li.className = "task" + (task.status === "done" ? " is-done" : "");
      li.dataset.priority = task.priority;

      var top = document.createElement("div"); top.className = "task-top";
      var title = document.createElement("p"); title.className = "task-title"; title.textContent = task.title;
      var badges = document.createElement("div"); badges.className = "badges";
      badges.appendChild(badge(statusLabel(task.status), "status-" + task.status));
      badges.appendChild(badge(priorityLabel(task.priority)));
      badges.appendChild(badge(categoryLabel(task.category)));
      badges.appendChild(badge(languageLabel(task.language)));
      if (Core.isOverdue(task)) badges.appendChild(badge(t("overdueBadge"), "overdue"));
      top.appendChild(title); top.appendChild(badges);
      li.appendChild(top);

      if (task.due) {
        var meta = document.createElement("div"); meta.className = "task-meta";
        meta.textContent = t("dueOn") + ": " + task.due;
        li.appendChild(meta);
      }
      if (task.notes) {
        var notes = document.createElement("p"); notes.className = "task-notes"; notes.textContent = task.notes;
        li.appendChild(notes);
      }

      var actions = document.createElement("div"); actions.className = "task-actions";
      var toggle = document.createElement("button");
      toggle.type = "button"; toggle.className = "btn btn-ghost";
      toggle.textContent = task.status === "done" ? t("reopen") : t("markDone");
      toggle.addEventListener("click", function () {
        task.status = task.status === "done" ? "todo" : "done";
        task.updatedAt = new Date().toISOString();
        save(); render();
      });
      var edit = document.createElement("button");
      edit.type = "button"; edit.className = "btn btn-ghost"; edit.textContent = t("edit");
      edit.addEventListener("click", function () { startEdit(task); });
      var del = document.createElement("button");
      del.type = "button"; del.className = "btn btn-danger"; del.textContent = t("remove");
      del.addEventListener("click", function () {
        if (!window.confirm(t("confirmDelete"))) return;
        tasks = tasks.filter(function (x) { return x.id !== task.id; });
        if (editingId === task.id) cancelEdit();
        save(); render(); toast(t("deleted"));
      });
      actions.appendChild(toggle); actions.appendChild(edit); actions.appendChild(del);
      li.appendChild(actions);
      list.appendChild(li);
    });
  }

  function startEdit(task) {
    editingId = task.id;
    $("taskId").value = task.id;
    $("title").value = task.title;
    $("category").value = task.category;
    $("language").value = task.language;
    $("priority").value = task.priority;
    $("status").value = task.status;
    $("due").value = task.due || "";
    $("notes").value = task.notes || "";
    $("cancelEditBtn").hidden = false;
    applyLanguage();
    $("title").focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    editingId = null;
    form.reset();
    $("taskId").value = "";
    $("cancelEditBtn").hidden = true;
    $("titleError").hidden = true;
    applyLanguage();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var input = {
      id: editingId || undefined,
      title: $("title").value,
      category: $("category").value,
      language: $("language").value,
      priority: $("priority").value,
      status: $("status").value,
      due: $("due").value,
      notes: $("notes").value
    };
    var errors = Core.validateTask(input);
    if (errors.title) {
      var err = $("titleError");
      err.textContent = t("titleRequired");
      err.hidden = false;
      $("title").focus();
      return;
    }
    $("titleError").hidden = true;
    if (editingId) {
      var existing = tasks.find(function (x) { return x.id === editingId; });
      var updated = Core.normalizeTask(Object.assign({}, input, { createdAt: existing.createdAt }));
      tasks = tasks.map(function (x) { return x.id === editingId ? updated : x; });
      toast(t("saved"));
    } else {
      tasks.unshift(Core.normalizeTask(input));
      toast(t("added"));
    }
    save();
    cancelEdit();
  });

  $("cancelEditBtn").addEventListener("click", cancelEdit);
  ["search", "filterStatus", "filterCategory", "sortBy"].forEach(function (id) {
    $(id).addEventListener("input", render);
    $(id).addEventListener("change", render);
  });

  $("langToggle").addEventListener("click", function () {
    lang = lang === "ar" ? "en" : "ar";
    localStorage.setItem(LANG_KEY, lang);
    applyLanguage();
  });

  $("exportBtn").addEventListener("click", function () {
    var blob = new Blob([Core.tasksToCsv(tasks)], { type: "text/csv;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "qa-tasks.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast(t("exported"));
  });

  $("clearDoneBtn").addEventListener("click", function () {
    tasks = tasks.filter(function (x) { return x.status !== "done"; });
    save(); render(); toast(t("cleared"));
  });

  save();
  applyLanguage();
})();
