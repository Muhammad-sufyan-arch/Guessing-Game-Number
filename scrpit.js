/* ── State ── */
let target, attempts, guessHistory;

function initGame() {
    target = Math.floor(Math.random() * 99) + 1;
    attempts = 0;
    guessHistory = [];

    // Reset UI
    document.getElementById('guessInput').value = '';
    document.getElementById('attemptsCount').textContent = '0';
    document.getElementById('msg').textContent = '';
    document.getElementById('msg').className = '';
    document.getElementById('historyPills').innerHTML = '';
    document.getElementById('historyWrap').style.display = 'none';
    document.getElementById('guessBtn').disabled = false;
    document.getElementById('guessInput').disabled = false;
    document.getElementById('guessInput').focus();

    // Show game area, hide win screen
    document.getElementById('gameArea').style.display = '';
    document.getElementById('winScreen').classList.remove('visible');

    // Remove leftover confetti
    document.querySelectorAll('.confetti-piece').forEach(el => el.remove());
}

/* ── Core guess handler ── */
function handleGuess() {
    const input = document.getElementById('guessInput');
    const msgEl = document.getElementById('msg');
    const raw = input.value.trim();
    const guess = parseInt(raw, 10);

    // Clear previous animation class
    clearAnimation(input);
    clearAnimation(msgEl);

    // Validate
    if (raw === '' || isNaN(guess)) {
        showMsg(msgEl, '⚠️ Please enter a number first.', 'msg-warning');
        triggerShake(document.getElementById('card'));
        return;
    }
    if (guess < 1 || guess > 100) {
        showMsg(msgEl, '⚠️ That\'s out of range. Pick a number between 1 and 100.', 'msg-warning');
        triggerShake(document.getElementById('card'));
        input.value = '';
        return;
    }
    if (guessHistory.includes(guess)) {
        showMsg(msgEl, `🔁 You already tried ${guess}. Give something new a shot!`, 'msg-warning');
        triggerShake(input);
        return;
    }

    // Register attempt
    attempts++;
    guessHistory.push(guess);
    document.getElementById('attemptsCount').textContent = attempts;

    if (guess < target) {
        showMsg(msgEl, `📉 Too low! Aim higher than ${guess}.`, 'msg-low');
        addHistoryPill(guess, 'low');
        triggerShake(input);
    } else if (guess > target) {
        showMsg(msgEl, `📈 Too high! Go below ${guess}.`, 'msg-high');
        addHistoryPill(guess, 'high');
        triggerShake(input);
    } else {
        // WIN
        addHistoryPill(guess, 'win');
        triggerWin();
        return;
    }

    // Show history after first guess
    if (guessHistory.length > 0) {
        document.getElementById('historyWrap').style.display = '';
    }

    input.value = '';
    input.focus();
}

/* ── Win sequence ── */
function triggerWin() {
    document.getElementById('guessBtn').disabled = true;
    document.getElementById('guessInput').disabled = true;

    setTimeout(() => {
        document.getElementById('gameArea').style.display = 'none';
        document.getElementById('revealNumber').textContent = target;
        document.getElementById('winAttempts').textContent = attempts;
        document.getElementById('winLabel').textContent =
            attempts === 1 ? 'First try — incredible! 🌟' : attempts <= 5 ? 'Stellar guessing 🏆' : 'Attempt' + (attempts !== 1 ? 's' : '');
        document.getElementById('winScreen').classList.add('visible');
        spawnConfetti();
    }, 300);
}

/* ── Confetti burst ── */
function spawnConfetti() {
    const card = document.getElementById('card');
    const colors = ['#c084fc', '#4ade80', '#fbbf24', '#f87171', '#60a5fa', '#f472b6'];
    for (let i = 0; i < 34; i++) {
        const el = document.createElement('div');
        el.className = 'confetti-piece';
        el.style.cssText = `
        left: ${Math.random() * 100}%;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        animation-delay: ${Math.random() * 0.6}s;
        animation-duration: ${0.8 + Math.random() * 0.7}s;
        transform: rotate(${Math.random() * 360}deg);
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      `;
        card.appendChild(el);
        el.addEventListener('animationend', () => el.remove());
    }
}

/* ── Helpers ── */
function showMsg(el, text, cls) {
    el.textContent = text;
    el.className = cls + ' bounce-in';
}

function addHistoryPill(value, type) {
    const pill = document.createElement('span');
    pill.className = 'pill ' + (type === 'high' ? 'high' : 'low');
    pill.textContent = value + (type === 'high' ? ' ↑' : type === 'low' ? ' ↓' : ' ✓');
    document.getElementById('historyPills').appendChild(pill);
    document.getElementById('historyWrap').style.display = '';
}

function triggerShake(el) {
    el.classList.remove('shake');
    void el.offsetWidth; // reflow
    el.classList.add('shake');
    el.addEventListener('animationend', () => el.classList.remove('shake'), { once: true });
}

function clearAnimation(el) {
    el.classList.remove('bounce-in', 'shake');
    void el.offsetWidth;
}

/* ── Event bindings ── */
document.getElementById('guessBtn').addEventListener('click', handleGuess);
document.getElementById('playAgainBtn').addEventListener('click', initGame);
document.getElementById('guessInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') handleGuess();
});

/* ── Kick off ── */
initGame();