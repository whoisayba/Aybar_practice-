// Этот код выполняется, когда страница полностью загрузилась
// Приложение: Студенческий помощник АВПК

document.addEventListener("DOMContentLoaded", () => {
  console.log("Приложение запущено!");

  const storage = {
    get(key, defaultValue) {
      const saved = localStorage.getItem(key);
      if (!saved) return defaultValue;
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(`Ошибка чтения ${key}:`, e);
        return defaultValue;
      }
    },
    set(key, value) {
      localStorage.setItem(key, JSON.stringify(value));
    }
  };

  function escapeHTML(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function formatDate(dateValue) {
    const date = new Date(dateValue);
    return date.toLocaleString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function makeId() {
    return Date.now() + Math.floor(Math.random() * 1000);
  }

  // === Переключение экранов ===
  const navButtons = document.querySelectorAll(".bottom-nav button");
  const screens = document.querySelectorAll(".screen");
  const pageTitle = document.getElementById("page-title");
  const titles = {
    home: "Главная",
    tasks: "Задачи",
    notes: "Заметки",
    grades: "Оценки",
    schedule: "Расписание"
  };

  function showScreen(screenId) {
    screens.forEach(screen => {
      screen.classList.toggle("active", screen.id === screenId);
    });

    navButtons.forEach(button => {
      button.classList.toggle("active", button.dataset.screen === screenId);
    });

    pageTitle.textContent = titles[screenId] || "Главная";

    if (screenId === "home") updateSummary();
    if (screenId === "schedule") renderSchedule();
  }

  navButtons.forEach(button => {
    button.addEventListener("click", () => {
      showScreen(button.dataset.screen);
    });
  });
  console.log("Навигация готова!");

  // === Главная и тема ===
  const greetingText = document.getElementById("greeting-text");
  const themeToggle = document.getElementById("theme-toggle");
  const resetDataButton = document.getElementById("reset-data");

  function setGreeting() {
    const hours = new Date().getHours();
    let greeting;

    if (hours < 6) {
      greeting = "Доброй ночи, студент!";
    } else if (hours < 12) {
      greeting = "Доброе утро, студент!";
    } else if (hours < 18) {
      greeting = "Добрый день, студент!";
    } else {
      greeting = "Добрый вечер, студент!";
    }

    greetingText.textContent = greeting;
  }

  function applyTheme() {
    const isDark = localStorage.getItem("darkTheme") === "true";
    document.body.classList.toggle("dark", isDark);
    themeToggle.checked = isDark;
  }

  themeToggle.addEventListener("change", () => {
    localStorage.setItem("darkTheme", themeToggle.checked ? "true" : "false");
    applyTheme();
  });

  resetDataButton.addEventListener("click", () => {
    const ok = confirm("Вы точно хотите удалить все задачи, заметки, оценки и расписание?");
    if (!ok) return;
    localStorage.clear();
    location.reload();
  });

  function updateSummary() {
    document.getElementById("summary-tasks").textContent = tasks.length;
    document.getElementById("summary-notes").textContent = notes.length;
    document.getElementById("summary-grades").textContent = grades.length;
  }

  // === Раздел Задачи ===
  const taskForm = document.getElementById("task-form");
  const taskInput = document.getElementById("task-input");
  const taskList = document.getElementById("task-list");
  const taskStats = document.getElementById("task-stats");
  const filterButtons = document.querySelectorAll(".filter-btn");
  let currentFilter = "all";

  function loadTasks() {
    const loaded = storage.get("tasks", []);
    return loaded.map(item => {
      if (typeof item === "string") {
        return { id: makeId(), title: item, done: false, createdAt: new Date().toISOString() };
      }
      return {
        id: item.id || makeId(),
        title: item.title || "Без названия",
        done: Boolean(item.done),
        createdAt: item.createdAt || new Date().toISOString()
      };
    });
  }

  let tasks = loadTasks();

  function saveTasks() {
    storage.set("tasks", tasks);
  }

  function getFilteredTasks() {
    if (currentFilter === "active") return tasks.filter(task => !task.done);
    if (currentFilter === "done") return tasks.filter(task => task.done);
    return tasks;
  }

  function renderTaskStats() {
    const done = tasks.filter(task => task.done).length;
    const active = tasks.length - done;
    taskStats.textContent = `Всего: ${tasks.length} | Выполнено: ${done} | Осталось: ${active}`;
  }

  function renderTasks() {
    renderTaskStats();
    const visibleTasks = getFilteredTasks();

    if (visibleTasks.length === 0) {
      taskList.innerHTML = '<p class="empty-message">Нет задач</p>';
      return;
    }

    taskList.innerHTML = visibleTasks.map(task => `
      <div class="card task-card">
        <input type="checkbox" class="task-check" data-id="${task.id}" ${task.done ? "checked" : ""} aria-label="Выполнить задачу">
        <div class="task-text ${task.done ? "done" : ""}">
          <div>${escapeHTML(task.title)}</div>
          <div class="task-meta">ID: ${task.id} | Статус: ${task.done ? "выполнена" : "активна"}</div>
        </div>
        <button class="delete-btn task-delete" data-id="${task.id}" type="button" aria-label="Удалить задачу">×</button>
      </div>
    `).join("");
  }

  taskForm.addEventListener("submit", event => {
    event.preventDefault();
    const title = taskInput.value.trim();
    if (!title) return;

    tasks.push({
      id: makeId(),
      title,
      done: false,
      createdAt: new Date().toISOString()
    });

    saveTasks();
    taskInput.value = "";
    renderTasks();
    updateSummary();
  });

  taskList.addEventListener("change", event => {
    if (!event.target.classList.contains("task-check")) return;
    const id = Number(event.target.dataset.id);
    const task = tasks.find(item => item.id === id);
    if (!task) return;
    task.done = event.target.checked;
    saveTasks();
    renderTasks();
  });

  taskList.addEventListener("click", event => {
    if (!event.target.classList.contains("task-delete")) return;
    const id = Number(event.target.dataset.id);
    const ok = confirm("Удалить эту задачу?");
    if (!ok) return;
    tasks = tasks.filter(item => item.id !== id);
    saveTasks();
    renderTasks();
    updateSummary();
  });

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      currentFilter = button.dataset.filter;
      filterButtons.forEach(btn => btn.classList.toggle("active", btn === button));
      renderTasks();
    });
  });

  // === Раздел Заметки ===
  const noteForm = document.getElementById("note-form");
  const noteTitle = document.getElementById("note-title");
  const noteContent = document.getElementById("note-content");
  const noteList = document.getElementById("note-list");
  let notes = storage.get("notes", []);

  function saveNotes() {
    storage.set("notes", notes);
  }

  function renderNotes() {
    if (notes.length === 0) {
      noteList.innerHTML = '<p class="empty-message">Нет заметок</p>';
      return;
    }

    const sortedNotes = [...notes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    noteList.innerHTML = sortedNotes.map(note => `
      <div class="card">
        <div class="note-head">
          <div>
            <h3>${escapeHTML(note.title)}</h3>
            <div class="note-date">${formatDate(note.createdAt)}</div>
          </div>
          <button class="delete-btn note-delete" data-id="${note.id}" type="button" aria-label="Удалить заметку">×</button>
        </div>
        <div class="note-content">${escapeHTML(note.content)}</div>
      </div>
    `).join("");
  }

  noteForm.addEventListener("submit", event => {
    event.preventDefault();
    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();
    if (!title || !content) return;

    notes.push({
      id: makeId(),
      title,
      content,
      createdAt: new Date().toISOString()
    });

    saveNotes();
    noteForm.reset();
    renderNotes();
    updateSummary();
  });

  noteList.addEventListener("click", event => {
    if (!event.target.classList.contains("note-delete")) return;
    const id = Number(event.target.dataset.id);
    const ok = confirm("Удалить эту заметку?");
    if (!ok) return;
    notes = notes.filter(note => note.id !== id);
    saveNotes();
    renderNotes();
    updateSummary();
  });

  // === Раздел Оценки ===
  const gradeForm = document.getElementById("grade-form");
  const gradeSubject = document.getElementById("grade-subject");
  const gradeValue = document.getElementById("grade-value");
  const gradesResult = document.getElementById("grades-result");
  let grades = storage.get("grades", []);

  function saveGrades() {
    storage.set("grades", grades);
  }

  function average(values) {
    if (values.length === 0) return 0;
    const sum = values.reduce((acc, item) => acc + Number(item), 0);
    return sum / values.length;
  }

  function renderGrades() {
    if (grades.length === 0) {
      gradesResult.innerHTML = '<p class="empty-message">Нет оценок</p>';
      return;
    }

    const allAverage = average(grades.map(item => item.value)).toFixed(2);
    const grouped = grades.reduce((acc, grade) => {
      if (!acc[grade.subject]) acc[grade.subject] = [];
      acc[grade.subject].push(grade);
      return acc;
    }, {});

    const subjectCards = Object.entries(grouped).map(([subject, subjectGrades]) => {
      const values = subjectGrades.map(item => item.value);
      const subjectAverage = average(values).toFixed(2);
      const chips = subjectGrades.map(item => `<span class="grade-chip">${item.value}</span>`).join("");
      return `
        <div class="card">
          <div class="subject-title-row">
            <h3>${escapeHTML(subject)}</h3>
            <strong>Средний: ${subjectAverage}</strong>
          </div>
          <div class="grade-list">Оценки:</div>
          <div>${chips}</div>
        </div>
      `;
    }).join("");

    gradesResult.innerHTML = `
      <div class="card average-card">
        <h3>Общий средний балл</h3>
        <span class="average-number">${allAverage}</span>
      </div>
      ${subjectCards}
    `;
  }

  gradeForm.addEventListener("submit", event => {
    event.preventDefault();
    const subject = gradeSubject.value.trim();
    const value = Number(gradeValue.value);
    if (!subject || !value) return;

    grades.push({
      id: makeId(),
      subject,
      value,
      createdAt: new Date().toISOString()
    });

    saveGrades();
    gradeForm.reset();
    renderGrades();
    updateSummary();
  });

  // === Раздел Расписание ===
  const days = [
    { id: "mon", title: "Пн" },
    { id: "tue", title: "Вт" },
    { id: "wed", title: "Ср" },
    { id: "thu", title: "Чт" },
    { id: "fri", title: "Пт" },
    { id: "sat", title: "Сб" }
  ];
  const dayTabs = document.getElementById("day-tabs");
  const lessonForm = document.getElementById("lesson-form");
  const lessonTime = document.getElementById("lesson-time");
  const lessonSubject = document.getElementById("lesson-subject");
  const lessonRoom = document.getElementById("lesson-room");
  const lessonList = document.getElementById("lesson-list");
  let schedule = storage.get("schedule", []);
  let selectedDay = getCurrentDayId();

  function getCurrentDayId() {
    const index = new Date().getDay();
    const map = { 1: "mon", 2: "tue", 3: "wed", 4: "thu", 5: "fri", 6: "sat" };
    return map[index] || "mon";
  }

  function saveSchedule() {
    storage.set("schedule", schedule);
  }

  function renderDayTabs() {
    const today = getCurrentDayId();
    dayTabs.innerHTML = days.map(day => `
      <button
        class="day-tab ${day.id === selectedDay ? "active" : ""} ${day.id === today ? "today" : ""}"
        data-day="${day.id}"
        type="button">
        ${day.title}
      </button>
    `).join("");
  }

  function renderSchedule() {
    renderDayTabs();
    const lessons = schedule
      .filter(lesson => lesson.day === selectedDay)
      .sort((a, b) => a.time.localeCompare(b.time));

    if (lessons.length === 0) {
      lessonList.innerHTML = '<p class="empty-message">На этот день пар нет</p>';
      return;
    }

    lessonList.innerHTML = lessons.map(lesson => `
      <div class="card lesson-card">
        <div class="lesson-time">${escapeHTML(lesson.time)}</div>
        <div>
          <div class="lesson-subject">${escapeHTML(lesson.subject)}</div>
          <div class="lesson-room">${lesson.room ? `Аудитория: ${escapeHTML(lesson.room)}` : "Аудитория не указана"}</div>
        </div>
        <button class="delete-btn lesson-delete" data-id="${lesson.id}" type="button" aria-label="Удалить пару">×</button>
      </div>
    `).join("");
  }

  dayTabs.addEventListener("click", event => {
    if (!event.target.classList.contains("day-tab")) return;
    selectedDay = event.target.dataset.day;
    renderSchedule();
  });

  lessonForm.addEventListener("submit", event => {
    event.preventDefault();
    const time = lessonTime.value;
    const subject = lessonSubject.value.trim();
    const room = lessonRoom.value.trim();
    if (!time || !subject) return;

    schedule.push({
      id: makeId(),
      day: selectedDay,
      time,
      subject,
      room
    });

    saveSchedule();
    lessonForm.reset();
    renderSchedule();
  });

  lessonList.addEventListener("click", event => {
    if (!event.target.classList.contains("lesson-delete")) return;
    const id = Number(event.target.dataset.id);
    const ok = confirm("Удалить эту пару?");
    if (!ok) return;
    schedule = schedule.filter(lesson => lesson.id !== id);
    saveSchedule();
    renderSchedule();
  });

  // === Service Worker ===
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js")
        .then(reg => console.log("SW зарегистрирован:", reg.scope))
        .catch(err => console.error("Ошибка регистрации SW:", err));
    });
  }

  // === Первый запуск ===
  setGreeting();
  applyTheme();
  renderTasks();
  renderNotes();
  renderGrades();
  renderSchedule();
  updateSummary();
});
