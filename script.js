let userName = localStorage.getItem("bunkSafeName") || "";
let subjects = JSON.parse(localStorage.getItem("bunkSafeSubjects")) || [];
let targetPct = Number(localStorage.getItem("bunkSafeTarget")) || 75;

const welcomeModal = document.getElementById("welcome-modal");
const nameForm = document.getElementById("name-form");
const userNameInput = document.getElementById("user-name-input");
const appContainer = document.getElementById("app-container");
const displayName = document.getElementById("display-name");
const resetNameBtn = document.getElementById("reset-name-btn");

const form = document.getElementById("attendance-form");
const subjectInput = document.getElementById("subject-name");
const attendedInput = document.getElementById("attended-count");
const totalInput = document.getElementById("total-count");
const targetInput = document.getElementById("target-input");
const cardsContainer = document.getElementById("cards-container");
const subjectCountEl = document.getElementById("subject-count");

const overallStatusText = document.getElementById("overall-status-text");
const overallDetailText = document.getElementById("overall-detail-text");
const overallPercentEl = document.getElementById("overall-percent");
const statusBanner = document.getElementById("status-banner");

targetInput.value = targetPct;

// Subtle confetti burst
const canvas = document.getElementById("confetti-canvas");
const ctx = canvas.getContext("2d");
let particles = [];
let animId = null;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function launchConfetti() {
    const palette = ["#4f46e5", "#16a34a", "#0ea5e9", "#eab308"];
    particles = Array.from({ length: 45 }, () => ({
        x: canvas.width / 2 + (Math.random() - 0.5) * 140,
        y: canvas.height * 0.28,
        w: Math.random() * 7 + 4,
        h: Math.random() * 5 + 3,
        vx: (Math.random() - 0.5) * 9,
        vy: Math.random() * -7 - 2,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.15,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
    }));

    if (!animId) tickConfetti();
}

function tickConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.rot += p.vr;
        p.alpha = Math.max(0, p.alpha - 0.012);

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
    });

    particles = particles.filter((p) => p.alpha > 0 && p.y < canvas.height + 20);
    if (particles.length > 0) {
        animId = requestAnimationFrame(tickConfetti);
    } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        cancelAnimationFrame(animId);
        animId = null;
    }
}

function syncView() {
    if (userName) {
        welcomeModal.style.display = "none";
        appContainer.style.display = "flex";
        displayName.textContent = userName;
        render();
    } else {
        welcomeModal.style.display = "flex";
        appContainer.style.display = "none";
    }
}

function saveAndRender() {
    localStorage.setItem("bunkSafeSubjects", JSON.stringify(subjects));
    localStorage.setItem("bunkSafeTarget", String(targetPct));
    render();
}

function evaluateAttendance(attended, total, target) {
    const current = (attended / total) * 100;
    const ratio = target / 100;

    if (current >= target) {
        const canBunk = Math.max(0, Math.floor(attended / ratio - total));
        return {
            isSafe: true,
            canBunk,
            message:
                canBunk === 0
                    ? `You are right at ${target}%. Attend the next class to keep a buffer.`
                    : `You can bunk up to ${canBunk} more class${canBunk === 1 ? "" : "es"} and stay at or above ${target}%.`,
        };
    }

    const needAttend = Math.max(1, Math.ceil((ratio * total - attended) / (1 - ratio)));
    return {
        isSafe: false,
        needAttend,
        message: `Attend the next ${needAttend} consecutive class${needAttend === 1 ? "" : "es"} to reach ${target}%.`,
    };
}

function render() {
    cardsContainer.innerHTML = "";
    subjectCountEl.textContent = `${subjects.length} subject${subjects.length === 1 ? "" : "s"}`;

    if (subjects.length === 0) {
        overallStatusText.textContent = "No subjects added";
        overallDetailText.textContent = "Enter a subject above to check eligibility.";
        overallPercentEl.textContent = "0%";
        overallPercentEl.className = "overall-pct";
        statusBanner.style.display = "none";

        cardsContainer.innerHTML = `
      <div class="empty-box">
        <p class="muted">No subjects yet. Add your first course above.</p>
      </div>
    `;
        return;
    }

    let sumAttended = 0;
    let sumTotal = 0;

    subjects.forEach((sub) => {
        sumAttended += sub.attended;
        sumTotal += sub.total;

        const pct = ((sub.attended / sub.total) * 100).toFixed(1);
        const info = evaluateAttendance(sub.attended, sub.total, targetPct);
        const toneClass = info.isSafe ? "safe" : "warn";

        const card = document.createElement("div");
        card.className = "subject-card";
        card.innerHTML = `
      <div class="subject-top">
        <div>
          <div class="subject-title">${escapeHtml(sub.name)}</div>
          <p class="muted">${sub.attended} / ${sub.total} classes attended</p>
        </div>
        <span class="subject-pct ${toneClass}">${pct}%</span>
      </div>
      <p class="subject-note">${info.message}</p>
      <div class="subject-actions">
        <div class="step-buttons">
          <button type="button" class="btn-step" onclick="stepClass(${sub.id}, true)">+1 Attended</button>
          <button type="button" class="btn-step" onclick="stepClass(${sub.id}, false)">+1 Missed</button>
        </div>
        <button type="button" class="btn-remove" onclick="removeSubject(${sub.id})">Remove</button>
      </div>
    `;
        cardsContainer.appendChild(card);
    });

    const overallPct = ((sumAttended / sumTotal) * 100).toFixed(1);
    const overallInfo = evaluateAttendance(sumAttended, sumTotal, targetPct);
    const overallTone = overallInfo.isSafe ? "safe" : "warn";

    overallPercentEl.textContent = `${overallPct}%`;
    overallPercentEl.className = `overall-pct ${overallTone}`;
    overallDetailText.textContent = `${sumAttended} of ${sumTotal} total classes attended (Target ${targetPct}%)`;

    statusBanner.style.display = "block";
    statusBanner.className = `message-box ${overallTone}`;

    if (overallInfo.isSafe) {
        overallStatusText.textContent = "Eligible";
        statusBanner.innerHTML = `
      <strong>Congratulations, ${escapeHtml(userName)}!</strong> Your attendance is above ${targetPct}%.
      ${overallInfo.canBunk > 0 ? `You can safely bunk <strong>${overallInfo.canBunk}</strong> class${overallInfo.canBunk === 1 ? "" : "es"}.` : "Keep attending to stay eligible."}
    `;
    } else {
        overallStatusText.textContent = "Below Target";
        statusBanner.innerHTML = `
      <strong>Keep going, ${escapeHtml(userName)}.</strong> You are below ${targetPct}%.
      Attend the next <strong>${overallInfo.needAttend}</strong> consecutive class${overallInfo.needAttend === 1 ? "" : "es"} to get back on track.
    `;
    }
}

function escapeHtml(str) {
    return str
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function stepClass(id, attended) {
    subjects = subjects.map((sub) => {
        if (sub.id !== id) return sub;
        return {
            ...sub,
            attended: attended ? sub.attended + 1 : sub.attended,
            total: sub.total + 1,
        };
    });
    saveAndRender();
}

function removeSubject(id) {
    subjects = subjects.filter((sub) => sub.id !== id);
    saveAndRender();
}

nameForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = userNameInput.value.trim();
    if (!val) return;
    userName = val;
    localStorage.setItem("bunkSafeName", userName);
    syncView();
});

resetNameBtn.addEventListener("click", () => {
    localStorage.removeItem("bunkSafeName");
    userName = "";
    userNameInput.value = "";
    syncView();
});

form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = subjectInput.value.trim();
    const attended = Number(attendedInput.value);
    const total = Number(totalInput.value);

    if (!name) return;
    if (total <= 0) {
        alert("Total classes must be at least 1.");
        return;
    }
    if (attended > total) {
        alert("Attended classes cannot be greater than total classes.");
        return;
    }

    const wasAlreadySafe =
        subjects.length > 0 &&
        (subjects.reduce((a, s) => a + s.attended, 0) /
            subjects.reduce((a, s) => a + s.total, 0)) *
        100 >=
        targetPct;

    subjects.push({
        id: Date.now(),
        name,
        attended,
        total,
    });

    subjectInput.value = "";
    attendedInput.value = "";
    totalInput.value = "";
    saveAndRender();

    const nowAttended = subjects.reduce((a, s) => a + s.attended, 0);
    const nowTotal = subjects.reduce((a, s) => a + s.total, 0);
    const isNowSafe = (nowAttended / nowTotal) * 100 >= targetPct;

    if (isNowSafe && !wasAlreadySafe) {
        launchConfetti();
    }
});

targetInput.addEventListener("change", () => {
    const val = Number(targetInput.value);
    if (val >= 1 && val <= 100) {
        targetPct = val;
        saveAndRender();
    } else {
        targetInput.value = targetPct;
    }
});

syncView();