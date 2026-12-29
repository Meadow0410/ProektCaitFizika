// Показ формул выбранного раздела
function showSection(section) {
    const list = document.getElementById('formula-list');
    const filtered = formulas.filter(f => f.section === section);

    if (filtered.length === 0) {
        list.innerHTML = '<p>Формулы для этого раздела ещё не добавлены.</p>';
        return;
    }

    list.innerHTML = filtered.map(f => `
        <div class="formula-card">
            <h3>${f.name}</h3>
            <div class="formula">${f.formula}</div>
            <p><strong>Величины:</strong> ${f.variables}</p>
            <p><strong>Условие:</strong> ${f.condition}</p>
            <p><strong>Пример:</strong> ${f.example}</p>
        </div>
    `).join('');
}

// По умолчанию показываем механику
document.addEventListener('DOMContentLoaded', () => {
    showSection('mechanics');
});// === ТРЕНАЖЁР ===

let trainerState = {
    current: null,
    correct: 0,
    wrong: 0,
    answered: false
};

// Загрузка прогресса из localStorage
function loadProgress() {
    const saved = localStorage.getItem('ege_physics_progress');
    if (saved) {
        const data = JSON.parse(saved);
        trainerState.correct = data.correct || 0;
        trainerState.wrong = data.wrong || 0;
    }
}

// Сохранение прогресса
function saveProgress() {
    localStorage.setItem('ege_physics_progress', JSON.stringify({
        correct: trainerState.correct,
        wrong: trainerState.wrong
    }));
}

// Перемешивание массива
function shuffle(array) {
    return array.slice().sort(() => Math.random() - 0.5);
}

// Запуск нового вопроса
function nextQuestion() {
    const box = document.getElementById('trainer-box');
    trainerState.answered = false;

    // Случайная формула
    const randomIndex = Math.floor(Math.random() * formulas.length);
    const correct = formulas[randomIndex];
    trainerState.current = correct;

    // 3 неправильных варианта из других формул
    const others = formulas.filter(f => f.id !== correct.id);
    const wrongChoices = shuffle(others).slice(0, 3);

    // Все варианты + перемешивание
    const choices = shuffle([correct, ...wrongChoices]);

    // HTML
    box.innerHTML = `
        <div class="trainer-question">
            <p class="trainer-label">Что это за формула?</p>
            <div class="trainer-formula">${correct.formula}</div>
            <div class="trainer-options">
                ${choices.map((c, i) => `
                    <button class="trainer-option" data-id="${c.id}" onclick="checkAnswer(this)">
                        ${c.name}
                    </button>
                `).join('')}
            </div>
            <div class="trainer-feedback" id="trainer-feedback"></div>
            <div class="trainer-stats">
                Правильно: <span id="stat-correct">${trainerState.correct}</span> |
                Ошибок: <span id="stat-wrong">${trainerState.wrong}</span>
            </div>
            <button class="trainer-next" onclick="nextQuestion()" id="next-btn" style="display:none;">Следующий вопрос</button>
        </div>
    `;
}

// Проверка ответа
function checkAnswer(button) {
    if (trainerState.answered) return;
    trainerState.answered = true;

    const chosenId = button.dataset.id;
    const correctId = trainerState.current.id;
    const feedback = document.getElementById('trainer-feedback');

    // Отключаем все кнопки
    document.querySelectorAll('.trainer-option').forEach(btn => {
        btn.disabled = true;
        if (btn.dataset.id === correctId) {
            btn.classList.add('correct');
        }
    });

    if (chosenId === correctId) {
        trainerState.correct++;
        feedback.textContent = '✅ Верно!';
        feedback.className = 'trainer-feedback correct-feedback';
    } else {
        trainerState.wrong++;
        button.classList.add('wrong');
        feedback.textContent = '❌ Неверно. Правильный ответ выделен зелёным.';
        feedback.className = 'trainer-feedback wrong-feedback';
    }

    // Обновляем счётчик
    document.getElementById('stat-correct').textContent = trainerState.correct;
    document.getElementById('stat-wrong').textContent = trainerState.wrong;

    // Показываем кнопку «Следующий»
    document.getElementById('next-btn').style.display = 'inline-block';

    saveProgress();
}

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', () => {
    loadProgress();
    nextQuestion();
});