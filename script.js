let userName = localStorage.getItem("bunkSafeName") || "";
let userMode = localStorage.getItem("bunkSafeMode") || ""; // 'overall' or 'subject'
let subjects = JSON.parse(localStorage.getItem("bunkSafeSubjects")) || [];
let targetPct = Number(localStorage.getItem("bunkSafeTarget")) || 75;

// Overall Mode Cache
let overallState = JSON.parse(localStorage.getItem("bunkSafeOverallData")) || { att: 0, tot: 0 };

// Modal & Navigation Elements
const nameModal = document.getElementById("name-modal");
const modeModal = document.getElementById("mode-modal");
const appContainer = document.getElementById("app-container");
const displayName = document.getElementById("display-name");
const resetNameBtn = document.getElementById("reset-name-btn");
const switchModeBtn = document.getElementById("switch-mode-btn");

const overallCalcSection = document.getElementById("overall-calculator-section");
const subjectTrackerSection = document.getElementById("subject-tracker-section");

// Overall Mode Elements
const overallCalcForm = document.getElementById("overall-calc-form");
const overallAttInput = document.getElementById("overall-att-input");
const overallTotInput = document.getElementById("overall-tot-input");
const overallResultCard = document.getElementById("overall-result-card");
const overallCalcStatus = document.getElementById("overall-calc-status");
const overallCalcDetail = document.getElementById("overall-calc-detail");
const overallCalcPct = document.getElementById("overall-calc-pct");
const overallCalcBanner = document.getElementById("overall-calc-banner");

// Subject Mode Elements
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

// Confetti Effect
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

// Attendance Mathematical Calculations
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

// App Flow Navigation
function syncView() {
    if (!userName) {
        nameModal.style.display = "flex";
        modeModal.style.display = "none";
        appContainer.style.display = "none";
        return;
    }

    nameModal.style.display = "none";

    if (!userMode) {
        modeModal.style.display = "flex";
        appContainer.style.display = "none";
        return;
    }

    modeModal.style.display = "none";
    appContainer.style.display = "flex";
    displayName.textContent = userName;

    if (userMode === "overall") {
        overallCalcSection.style.display = "block";
        subjectTrackerSection.style.display = "none";
        if (overallState.tot > 0) {
            overallAttInput.value = overallState.att;
            overallTotInput.value = overallState.tot;
            renderOverallCalc(overallState.att, overallState.tot);
        }
    } else {
        overallCalcSection.style.display = "none";
        subjectTrackerSection.style.display = "block";
        renderSubjectTracker();
    }
}

function selectMode(mode) {
    userMode = mode;
    localStorage.setItem("bunkSafeMode", userMode);
    syncView();
}

switchModeBtn.addEventListener("click", () => {
    userMode = "";
    localStorage.removeItem("bunkSafeMode");
    syncView();
});

// Name Modal Form
document.getElementById("name-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = document.getElementById("user-name-input").value.trim();
    if (!val) return;
    userName = val;
    localStorage.setItem("bunkSafeName", userName);
    syncView();
});

resetNameBtn.addEventListener("click", () => {
    userName = "";
    userMode = "";
    localStorage.removeItem("bunkSafeName");
    localStorage.removeItem("bunkSafeMode");
    document.getElementById("user-name-input").value = "";
    syncView();
});

// Overall Calculator Execution
overallCalcForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const att = Number(overallAttInput.value);
    const tot = Number(overallTotInput.value);

    if (tot <= 0 || att > tot) {
        alert("Attended classes cannot exceed total classes conducted.");
        return;
    }

    overallState = { att, tot };
    localStorage.setItem("bunkSafeOverallData", JSON.stringify(overallState));
    renderOverallCalc(att, tot, true);
});

function renderOverallCalc(att, tot, shouldTriggerConfetti = false) {
    const pct = ((att / tot) * 100).toFixed(1);
    const info = evaluateAttendance(att, tot, targetPct);
    const tone = info.isSafe ? "safe" : "warn";

    overallResultCard.style.display = "block";
    overallCalcPct.textContent = `${pct}%`;
    overallCalcPct.className = `overall-pct ${tone}`;
    overallCalcDetail.textContent = `${att} attended out of ${tot} total classes (Target: ${targetPct}%)`;

    overallCalcBanner.className = `message-box ${tone}`;

    if (info.isSafe) {
        overallCalcStatus.textContent = "Eligible 🎉";
        overallCalcBanner.innerHTML = `
      <strong>Congratulations, ${escapeHtml(userName)}!</strong> You are well above ${targetPct}%.
      ${info.canBunk > 0 ? `You can safely bunk up to <strong>${info.canBunk}</strong> class${info.canBunk === 1 ? "" : "es"}.` : "Keep attending to stay safe."}
    `;
        if (shouldTriggerConfetti) launchConfetti();
    } else {
        overallCalcStatus.textContent = "Shortage Alert ⚠️";
        overallCalcBanner.innerHTML = `
      <strong>Heads up, ${escapeHtml(userName)}.</strong> You are below your ${targetPct}% requirement.
      Attend the next <strong>${info.needAttend}</strong> consecutive class${info.needAttend === 1 ? "" : "es"} to clear shortage.
    `;
    }
}

// Subject-Wise Tracker Execution
function saveAndRenderSubjectTracker() {
    localStorage.setItem("bunkSafeSubjects", JSON.stringify(subjects));
    localStorage.setItem("bunkSafeTarget", String(targetPct));
    renderSubjectTracker();
}

function renderSubjectTracker() {
    cardsContainer.innerHTML = "";
    subjectCountEl.textContent = `${subjects.length} subject${subjects.length === 1 ? "" : "s"}`;

    if (subjects.length === 0) {
        overallStatusText.textContent = "No subjects added";
        overallDetailText.textContent = "Enter a subject above to track your eligibility.";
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
    overallDetailText.textContent = `${sumAttended} of ${sumTotal} total classes attended (Target: ${targetPct}%)`;

    statusBanner.style.display = "block";
    statusBanner.className = `message-box ${overallTone}`;

    if (overallInfo.isSafe) {
        overallStatusText.textContent = "Eligible";
        statusBanner.innerHTML = `
      <strong>Congratulations, ${escapeHtml(userName)}!</strong> Your aggregate is above ${targetPct}%.
      ${overallInfo.canBunk > 0 ? `You can safely bunk <strong>${overallInfo.canBunk}</strong> class${overallInfo.canBunk === 1 ? "" : "es"}.` : "Keep attending to maintain it."}
    `;
    } else {
        overallStatusText.textContent = "Below Target";
        statusBanner.innerHTML = `
      <strong>Keep going, ${escapeHtml(userName)}.</strong> You are below ${targetPct}%.
      Attend the next <strong>${overallInfo.needAttend}</strong> consecutive class${overallInfo.needAttend === 1 ? "" : "es"} to clear shortage.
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
    saveAndRenderSubjectTracker();
}

function removeSubject(id) {
    subjects = subjects.filter((sub) => sub.id !== id);
    saveAndRenderSubjectTracker();
}

form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = subjectInput.value.trim();
    const attended = Number(attendedInput.value);
    const total = Number(totalInput.value);

    if (!name || total <= 0 || attended > total) {
        alert("Invalid entry: attended cannot exceed total classes conducted.");
        return;
    }

    const wasAlreadySafe =
        subjects.length > 0 &&
        (subjects.reduce((a, s) => a + s.attended, 0) /
            subjects.reduce((a, s) => a + s.total, 0)) *
        100 >=
        targetPct;

    subjects.push({ id: Date.now(), name, attended, total });
    subjectInput.value = "";
    attendedInput.value = "";
    totalInput.value = "";
    saveAndRenderSubjectTracker();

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
        localStorage.setItem("bunkSafeTarget", String(targetPct));
        if (userMode === "overall" && overallState.tot > 0) {
            renderOverallCalc(overallState.att, overallState.tot);
        } else {
            saveAndRenderSubjectTracker();
        }
    } else {
        targetInput.value = targetPct;
    }
});

syncView();