// script.js

class GameOfLife {
    constructor() {
        this.liveCells = new Set();
        this.history = [];
        this.maxHistory = 100; // Максимальное количество хранимых поколений
    }

    // Добавление живой клетки
    addLiveCell(x, y) {
        this.liveCells.add(`${x},${y}`);
    }

    // Удаление живой клетки
    removeLiveCell(x, y) {
        this.liveCells.delete(`${x},${y}`);
    }

    // Вычисление следующего поколения
    computeNextGeneration() {
        const neighborCounts = new Map();

        // Подсчет соседей
        this.liveCells.forEach(cell => {
            const [x, y] = cell.split(',').map(Number);
            for (let dx = -1; dx <= 1; dx++) {
                for (let dy = -1; dy <= 1; dy++) {
                    if (dx === 0 && dy === 0) continue;
                    const neighbor = `${x + dx},${y + dy}`;
                    neighborCounts.set(neighbor, (neighborCounts.get(neighbor) || 0) + 1);
                }
            }
        });

        const newLiveCells = new Set();

        // Определение новых живых клеток
        neighborCounts.forEach((count, cell) => {
            if (count === 3 || (count === 2 && this.liveCells.has(cell))) {
                newLiveCells.add(cell);
            }
        });

        return newLiveCells;
    }

    // Проверка, является ли текущее поколение повторением сдвигом предыдущего
    isPatternRepeated(prev, current) {
        const prevArray = [...prev].map(cell => cell.split(',').map(Number));
        const currentArray = [...current].map(cell => cell.split(',').map(Number));

        if (prevArray.length !== currentArray.length) return false;

        // Вычисляем возможные смещения по X и Y
        const dx = currentArray[0][0] - prevArray[0][0];
        const dy = currentArray[0][1] - prevArray[0][1];

        for (let i = 0; i < prevArray.length; i++) {
            const [x, y] = prevArray[i];
            if (!current.has(`${x + dx},${y + dy}`)) {
                return false;
            }
        }
        return true;
    }

    // Выполнение одного шага игры
    step() {
        const newLiveCells = this.computeNextGeneration();

        // Проверка на вымирание
        if (newLiveCells.size === 0) {
            return 'Все клетки умерли.';
        }

        // Проверка на повторение сдвигом
        for (let prev of this.history) {
            if (this.isPatternRepeated(prev, newLiveCells)) {
                return 'Шаблон повторяется.';
            }
        }

        // Проверка на отсутствие изменений (стабильное состояние)
        if (this.liveCells.size === newLiveCells.size && [...this.liveCells].every(cell => newLiveCells.has(cell))) {
            return 'Поле не изменяется.';
        }

        // Добавление текущего поколения в историю
        this.history.push(new Set(this.liveCells));
        if (this.history.length > this.maxHistory) {
            this.history.shift();
        }

        this.liveCells = newLiveCells;
        return null; // Игра продолжается
    }

    // Сброс игры
    reset() {
        this.liveCells.clear();
        this.history = [];
    }

    // Случайная инициализация
    randomize(probability = 0.2, range = 50) {
        this.reset();
        for (let x = -range; x <= range; x++) {
            for (let y = -range; y <= range; y++) {
                if (Math.random() < probability) {
                    this.addLiveCell(x, y);
                }
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const resetBtn = document.getElementById('resetBtn');
    const randomBtn = document.getElementById('randomBtn');
    const statusSpan = document.getElementById('status');

    const cellSize = 10;
    let offsetX = 0;
    let offsetY = 0;

    const game = new GameOfLife();
    let interval = null;

    // Функция отрисовки
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'black';
        game.liveCells.forEach(cell => {
            const [x, y] = cell.split(',').map(Number);
            const screenX = (x + offsetX) * cellSize + canvas.width / 2;
            const screenY = (y + offsetY) * cellSize + canvas.height / 2;
            ctx.fillRect(screenX, screenY, cellSize, cellSize);
        });
    }

    // Основной игровой цикл
    function gameLoop() {
        const status = game.step();
        if (status) {
            clearInterval(interval);
            interval = null;
            statusSpan.textContent = `Игра окончена: ${status}`;
        }
        draw();
    }

    // Обработчики кнопок
    startBtn.addEventListener('click', () => {
        if (!interval) {
            interval = setInterval(gameLoop, 200);
            statusSpan.textContent = '';
        }
    });

    pauseBtn.addEventListener('click', () => {
        if (interval) {
            clearInterval(interval);
            interval = null;
        }
    });

    resetBtn.addEventListener('click', () => {
        if (interval) {
            clearInterval(interval);
            interval = null;
        }
        game.reset();
        // Добавьте начальные клетки или оставьте пустым
        // Например, можно добавить статический паттерн или оставить поле пустым
        statusSpan.textContent = '';
        draw();
    });

    randomBtn.addEventListener('click', () => {
        if (interval) {
            clearInterval(interval);
            interval = null;
        }
        game.randomize(0.2, 50); // probability и диапазон можно настроить
        statusSpan.textContent = '';
        draw();
    });

    // Реализация возможности добавления живых клеток кликом
    canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left - canvas.width / 2) / cellSize) - offsetX;
        const y = Math.floor((e.clientY - rect.top - canvas.height / 2) / cellSize) - offsetY;
        const cell = `${x},${y}`;
        if (game.liveCells.has(cell)) {
            game.removeLiveCell(x, y);
        } else {
            game.addLiveCell(x, y);
        }
        draw();
    });

    // Инициализация с глайдером или случайным состоянием
    // Можно раскомментировать одну из двух опций

    // Опция 1: Добавление глайдера
    /*
    game.addLiveCell(1, 0);
    game.addLiveCell(2, 1);
    game.addLiveCell(0, 2);
    game.addLiveCell(1, 2);
    game.addLiveCell(2, 2);
    */

    // Опция 2: Случайная инициализация
    game.randomize(0.2, 50); // probability = 20%, диапазон координат от -50 до +50

    // Первоначальная отрисовка
    draw();
});
