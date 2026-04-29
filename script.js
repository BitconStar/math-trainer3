// Переменные состояния
let currentExample = {};
let userAnswer = "";
let currentStudent = {
  className: "",
  firstName: "",
  lastName: "",
  fullName: "",
};
let stats = {
  correct: 0,
  wrong: 0,
  total: 0,
};

let operations = {
  addition: true,
  subtraction: true,
  multiplication: true,
  division: true,
};

// Получение элементов DOM
const num1Element = document.getElementById("num1");
const num2Element = document.getElementById("num2");
const operatorElement = document.getElementById("operator");
const answerInput = document.getElementById("answer-input");
const answerText = document.getElementById("answer-text");
const feedback = document.getElementById("feedback");
const submitBtn = document.getElementById("submit-btn");
const nextBtn = document.getElementById("next-btn");
const deleteBtn = document.getElementById("delete-btn");
const virtualKeyboard = document.getElementById("virtual-keyboard");

// Счетчики
const correctCount = document.getElementById("correct-count");
const wrongCount = document.getElementById("wrong-count");
const totalCount = document.getElementById("total-count");
const percentageCount = document.getElementById("percentage-count");

// Модальные окна
const nameModal = document.getElementById("name-modal");
const leaderboardModal = document.getElementById("leaderboard-modal");
const mistakesModal = document.getElementById("mistakes-modal");
const studentClass = document.getElementById("student-class");
const studentFirstName = document.getElementById("student-firstname");
const studentLastName = document.getElementById("student-lastname");
const startBtn = document.getElementById("start-btn");
const currentStudentName = document.getElementById("current-student-name");
const changeNameBtn = document.getElementById("change-name-btn");
const leaderboardBtn = document.getElementById("leaderboard-btn");
const closeLeaderboardBtn = document.getElementById("close-leaderboard");
const closeMistakesBtn = document.getElementById("close-mistakes");
const mistakesContainer = document.getElementById("mistakes-container");
const mistakesTitle = document.getElementById("mistakes-title");

// Таблица лидеров
const leaderboardTable = document.getElementById("leaderboard-table");
const leaderboardBody = document.getElementById("leaderboard-body");

// Чекбоксы операций
const additionCheck = document.getElementById("addition");
const subtractionCheck = document.getElementById("subtraction");
const multiplicationCheck = document.getElementById("multiplication");
const divisionCheck = document.getElementById("division");

// Инициализация
document.addEventListener("DOMContentLoaded", () => {
  showNameModal();
  setupEventListeners();
  loadLeaderboard();
});

// Показать модальное окно для ввода данных
function showNameModal() {
  nameModal.classList.remove("hidden");
  studentClass.focus();
}

// Скрыть модальное окно для ввода имени
function hideNameModal() {
  nameModal.classList.add("hidden");
  // Устанавливаем фокус на поле ввода ответа и активируем его
  setTimeout(() => {
    answerInput.click();
    answerInput.focus();
  }, 100);
}

// Настройка обработчиков событий
function setupEventListeners() {
  // Кнопка начать решение
  startBtn.addEventListener("click", () => {
    const className = studentClass.value.trim();
    const firstName = studentFirstName.value.trim();
    const lastName = studentLastName.value.trim();

    if (className && firstName && lastName) {
      currentStudent.className = className;
      currentStudent.firstName = firstName;
      currentStudent.lastName = lastName;
      currentStudent.fullName = `${className} ${lastName} ${firstName}`;
      currentStudentName.textContent = currentStudent.fullName;
      hideNameModal();
      generateNewExample();
      updateStats();
    } else {
      alert("Пожалуйста, введите класс, имя и фамилию!");
    }
  });

  // Enter в поле класса
  studentClass.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      studentFirstName.focus();
    }
  });

  // Enter в поле имени
  studentFirstName.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      studentLastName.focus();
    }
  });

  // Enter в поле фамилии
  studentLastName.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      startBtn.click();
    }
  });

  // Кнопка изменить данные
  changeNameBtn.addEventListener("click", () => {
    studentClass.value = "";
    studentFirstName.value = "";
    studentLastName.value = "";
    showNameModal();
  });

  // Кнопка таблица лидеров
  leaderboardBtn.addEventListener("click", showLeaderboard);
  closeLeaderboardBtn.addEventListener("click", hideLeaderboard);

  // Закрытие таблицы при клике вне её
  leaderboardModal.addEventListener("click", (e) => {
    if (e.target === leaderboardModal) {
      hideLeaderboard();
    }
  });

  // Закрытие модального окна с ошибками
  closeMistakesBtn.addEventListener("click", hideMistakes);
  mistakesModal.addEventListener("click", (e) => {
    if (e.target === mistakesModal) {
      hideMistakes();
    }
  });

  // Виртуальная клавиатура
  const keyButtons = document.querySelectorAll(".key-button");
  keyButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.getAttribute("data-value");
      if (value !== null) {
        addToAnswer(value);
      }
    });
  });

  // Кнопка удалить
  deleteBtn.addEventListener("click", deleteLastChar);

  // Кнопка ответить
  submitBtn.addEventListener("click", checkAnswer);

  // Кнопка дальше
  nextBtn.addEventListener("click", nextExample);

  // Клик на поле ввода
  answerInput.addEventListener("click", () => {
    answerInput.classList.add("active");
    answerInput.focus();
  });

  // Физическая клавиатура (для удобства)
  document.addEventListener("keydown", (e) => {
    // Если фокус на полях ввода данных - позволяем стандартное поведение браузера
    if (
      document.activeElement === studentClass ||
      document.activeElement === studentFirstName ||
      document.activeElement === studentLastName
    ) {
      // Enter переводит на следующее поле
      if (e.key === "Enter" && document.activeElement === studentClass) {
        studentFirstName.focus();
        e.preventDefault();
      } else if (
        e.key === "Enter" &&
        document.activeElement === studentFirstName
      ) {
        studentLastName.focus();
        e.preventDefault();
      } else if (
        e.key === "Enter" &&
        document.activeElement === studentLastName
      ) {
        startBtn.click();
        e.preventDefault();
      }
      return;
    }

    // Для поля ввода ответа
    if (e.key === "Backspace") {
      deleteLastChar();
      e.preventDefault();
    } else if (e.key === "Enter") {
      if (nextBtn.classList.contains("show")) {
        nextExample();
      } else {
        checkAnswer();
      }
      e.preventDefault();
    } else if (/[0-9-]/.test(e.key)) {
      addToAnswer(e.key);
      e.preventDefault();
    }
  });

  // Обновление операций
  additionCheck.addEventListener("change", updateOperations);
  subtractionCheck.addEventListener("change", updateOperations);
  multiplicationCheck.addEventListener("change", updateOperations);
  divisionCheck.addEventListener("change", updateOperations);
}

// Обновить таблицу лидеров на экране
function showLeaderboard() {
  loadLeaderboard();
  leaderboardModal.classList.remove("hidden");
}

function hideLeaderboard() {
  leaderboardModal.classList.add("hidden");
}

// Загрузить данные таблицы лидеров
function loadLeaderboard() {
  const allResults = JSON.parse(localStorage.getItem("mathResults")) || {};

  // Сортируем по количеству правильных ответов, потом по проценту, потом по дате
  const sortedResults = Object.entries(allResults)
    .map(([name, data]) => ({
      name,
      correct: data.correct,
      wrong: data.wrong,
      total: data.total,
      date: data.date || new Date().toLocaleDateString("ru-RU"),
      percentage:
        data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
    }))
    .sort((a, b) => {
      if (b.correct !== a.correct) return b.correct - a.correct;
      if (b.percentage !== a.percentage) return b.percentage - a.percentage;
      // Сортируем по дате (новые первыми)
      return new Date(b.date) - new Date(a.date);
    });

  // Очистить таблицу
  leaderboardBody.innerHTML = "";

  if (sortedResults.length === 0) {
    leaderboardBody.innerHTML =
      '<tr><td colspan="7" style="text-align: center; padding: 20px; color: #999;">Нет данных. Решите примеры, чтобы попасть в таблицу!</td></tr>';
    return;
  }

  // Заполнить таблицу
  sortedResults.forEach((student, index) => {
    const row = document.createElement("tr");

    // Добавляем классы для медалей
    if (index === 0) row.classList.add("gold");
    else if (index === 1) row.classList.add("silver");
    else if (index === 2) row.classList.add("bronze");

    // Делаем строку кликабельной, если есть ошибки
    if (student.wrong > 0) {
      row.classList.add("clickable");
      row.addEventListener("click", () => showMistakes(student.name));
    }

    row.innerHTML = `
            <td class="rank">${index + 1}</td>
            <td class="name">${student.name}</td>
            <td class="correct">${student.correct}</td>
            <td class="wrong">${student.wrong}</td>
            <td class="total">${student.total}</td>
            <td class="percentage">${student.percentage}%</td>
            <td class="date">${student.date}</td>
        `;
    leaderboardBody.appendChild(row);
  });
}

// Сохранить текущие результаты
function saveStudentResults() {
  if (!currentStudent.fullName) return;

  const allResults = JSON.parse(localStorage.getItem("mathResults")) || {};

  // Инициализируем результаты студента, если их еще нет
  if (!allResults[currentStudent.fullName]) {
    allResults[currentStudent.fullName] = {
      correct: 0,
      wrong: 0,
      total: 0,
      mistakes: [],
      date: new Date().toLocaleDateString("ru-RU"),
    };
  }

  allResults[currentStudent.fullName].correct = stats.correct;
  allResults[currentStudent.fullName].wrong = stats.wrong;
  allResults[currentStudent.fullName].total = stats.total;
  // Обновляем дату при каждом сохранении
  allResults[currentStudent.fullName].date = new Date().toLocaleDateString(
    "ru-RU",
  );

  localStorage.setItem("mathResults", JSON.stringify(allResults));
}

// Обновление выбранных операций
function updateOperations() {
  operations.addition = additionCheck.checked;
  operations.subtraction = subtractionCheck.checked;
  operations.multiplication = multiplicationCheck.checked;
  operations.division = divisionCheck.checked;

  const hasAny = Object.values(operations).some((v) => v);
  if (!hasAny) {
    additionCheck.checked = true;
    operations.addition = true;
  }

  generateNewExample();
}

// Генерирование нового примера
function generateNewExample() {
  feedback.textContent = "";
  feedback.className = "feedback";
  userAnswer = "";
  answerText.textContent = "";
  submitBtn.style.display = "block";
  nextBtn.classList.remove("show");
  answerInput.classList.remove("active");

  // Выбираем случайную операцию из доступных
  const availableOps = Object.keys(operations).filter((op) => operations[op]);
  const operation =
    availableOps[Math.floor(Math.random() * availableOps.length)];

  let num1, num2, operator, result;

  switch (operation) {
    case "addition":
      num1 = Math.floor(Math.random() * 20) - 10; // -10 до 9
      num2 = Math.floor(Math.random() * 20) - 10;
      operator = "+";
      result = num1 + num2;
      break;

    case "subtraction":
      num1 = Math.floor(Math.random() * 20) - 10;
      num2 = Math.floor(Math.random() * 20) - 10;
      operator = "-";
      result = num1 - num2;
      break;

    case "multiplication":
      num1 = Math.floor(Math.random() * 12) - 6; // -6 до 5
      num2 = Math.floor(Math.random() * 12) - 6;
      operator = "×";
      result = num1 * num2;
      break;

    case "division":
      // Генерируем так, чтобы деление было без остатка
      const divisor = Math.floor(Math.random() * 9) + 1; // 1-9
      const quotient = Math.floor(Math.random() * 10) - 5; // -5 до 4
      num1 = divisor * quotient;
      num2 = divisor;
      operator = "÷";
      result = quotient;
      break;
  }

  currentExample = {
    num1: num1,
    num2: num2,
    operator: operator,
    result: result,
  };

  updateDisplay();
}

// Обновление отображения примера
function updateDisplay() {
  // Обрабатываем скобки для отрицательных чисел
  // Скобки только для деления и умножения
  if (currentExample.operator === "÷" || currentExample.operator === "×") {
    if (currentExample.num2 < 0) {
      num2Element.textContent = `(${currentExample.num2})`;
    } else {
      num2Element.textContent = currentExample.num2;
    }
  } else {
    // Для сложения и вычитания - без скобок
    num2Element.textContent = currentExample.num2;
  }

  num1Element.textContent = currentExample.num1;
  operatorElement.textContent = currentExample.operator;
}

// Добавление символа к ответу
function addToAnswer(char) {
  // Ограничиваем длину ответа
  if (userAnswer.length >= 5) return;

  // Минус может быть только в начале
  if (char === "-") {
    if (userAnswer.length === 0) {
      userAnswer = "-";
    } else if (userAnswer === "-") {
      userAnswer = "";
    }
  } else {
    userAnswer += char;
  }

  updateAnswerDisplay();
}

// Удаление последнего символа
function deleteLastChar() {
  userAnswer = userAnswer.slice(0, -1);
  updateAnswerDisplay();
}

// Обновление отображения ответа
function updateAnswerDisplay() {
  answerText.textContent = userAnswer || "...";
}

// Проверка ответа
function checkAnswer() {
  if (userAnswer === "") {
    feedback.textContent = "❌ Введите ответ!";
    feedback.className = "feedback wrong";
    return;
  }

  const userNum = parseInt(userAnswer);

  if (userNum === currentExample.result) {
    feedback.innerHTML = "✅ Правильно! Молодец! 🌟";
    feedback.className = "feedback correct";
    stats.correct++;
  } else {
    feedback.innerHTML = `❌ Неправильно! Правильный ответ: <strong>${currentExample.result}</strong>`;
    feedback.className = "feedback wrong";
    stats.wrong++;

    // Сохраняем неправильный пример
    saveMistake({
      num1: currentExample.num1,
      operator: currentExample.operator,
      num2: currentExample.num2,
      correctAnswer: currentExample.result,
      userAnswer: userNum,
    });
  }

  stats.total++;
  updateStats();
  saveStudentResults();
  submitBtn.style.display = "none";
  nextBtn.classList.add("show");
}

// Следующий пример
function nextExample() {
  userAnswer = "";
  generateNewExample();
}

// Обновление статистики
function updateStats() {
  correctCount.textContent = stats.correct;
  wrongCount.textContent = stats.wrong;
  totalCount.textContent = stats.total;

  if (stats.total > 0) {
    const percentage = Math.round((stats.correct / stats.total) * 100);
    percentageCount.textContent = percentage + "%";
  } else {
    percentageCount.textContent = "0%";
  }
}

// Сохранение неправильного примера
function saveMistake(mistake) {
  if (!currentStudent.fullName) return;

  const allResults = JSON.parse(localStorage.getItem("mathResults")) || {};

  if (!allResults[currentStudent.fullName]) {
    allResults[currentStudent.fullName] = {
      correct: 0,
      wrong: 0,
      total: 0,
      mistakes: [],
      date: new Date().toLocaleDateString("ru-RU"),
    };
  }

  if (!allResults[currentStudent.fullName].mistakes) {
    allResults[currentStudent.fullName].mistakes = [];
  }

  allResults[currentStudent.fullName].mistakes.push(mistake);
  localStorage.setItem("mathResults", JSON.stringify(allResults));
}

// Показать неправильные примеры для ученика
function showMistakes(studentName) {
  const allResults = JSON.parse(localStorage.getItem("mathResults")) || {};
  const studentData = allResults[studentName];

  if (
    !studentData ||
    !studentData.mistakes ||
    studentData.mistakes.length === 0
  ) {
    mistakesContainer.innerHTML =
      '<p style="text-align: center; color: #999; padding: 20px;">Нет ошибок</p>';
  } else {
    mistakesContainer.innerHTML = "";

    studentData.mistakes.forEach((mistake, index) => {
      const mistakeCard = document.createElement("div");
      mistakeCard.className = "mistake-card";

      // Скобки только для деления и умножения
      let num2Display;
      if (
        (mistake.operator === "÷" || mistake.operator === "×") &&
        mistake.num2 < 0
      ) {
        num2Display = `(${mistake.num2})`;
      } else {
        num2Display = mistake.num2;
      }

      mistakeCard.innerHTML = `
        <div class="mistake-number">#${index + 1}</div>
        <div class="mistake-example">
          <span class="mistake-num">${mistake.num1}</span>
          <span class="mistake-op">${mistake.operator}</span>
          <span class="mistake-num">${num2Display}</span>
          <span class="mistake-equals">=</span>
          <span class="mistake-answer">?</span>
        </div>
        <div class="mistake-details">
          <div class="mistake-detail-row">
            <span>Правильный ответ: <strong>${mistake.correctAnswer}</strong></span>
          </div>
          <div class="mistake-detail-row">
            <span>Твой ответ: <strong style="color: #e74c3c;">${mistake.userAnswer}</strong></span>
          </div>
        </div>
      `;

      mistakesContainer.appendChild(mistakeCard);
    });
  }

  mistakesTitle.textContent = `❌ Неправильные примеры (${studentName})`;
  mistakesModal.classList.remove("hidden");
}

// Скрыть модальное окно с ошибками
function hideMistakes() {
  mistakesModal.classList.add("hidden");
}

// Фокус на поле ввода при загрузке
window.addEventListener("load", () => {
  studentClass.focus();
});
