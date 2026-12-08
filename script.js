const form = document.getElementById("form");
const subjectEl = document.getElementById("subject");
const attendedEl = document.getElementById("attended");
const totalEl = document.getElementById("total");
const targetEl = document.getElementById("target");
const listEl = document.getElementById("list");
const overallEl = document.getElementById("overall");

let items = JSON.parse(localStorage.getItem("attItems")) || [];
let target = Number(localStorage.getItem("attTarget")) || 75;
targetEl.value = target;

function save() {
    localStorage.setItem("attItems", JSON.stringify(items));
    localStorage.setItem("attTarget", target);
    render();
}

function adviceText(att, tot, tgt) {
    const pct = (att / tot) * 100;
    const r = tgt / 100;
    if (pct >= tgt) {
        const skip = Math.max(0, Math.floor(att / r - tot));
        return `Eligible: can miss ${skip} more class(es)`;
    }
    const need = Math.max(1, Math.ceil((r * tot - att) / (1 - r)));
    return `Shortage: attend next ${need} class(es) for ${tgt}%`;
}

function render() {
    listEl.innerHTML = "";
    let sumAtt = 0;
    let sumTot = 0;

    items.forEach((it) => {
        sumAtt += it.att;
        sumTot += it.tot;
        const pct = ((it.att / it.tot) * 100).toFixed(1);
        const ok = Number(pct) >= target;

        const div = document.createElement("div");
        div.className = `card ${ok ? "ok" : "low"}`;
        div.innerHTML = `
      <strong>${it.name}</strong> — <b>${pct}%</b> (${it.att}/${it.tot})
      <p>${adviceText(it.att, it.tot, target)}</p>
      <button class="del" onclick="removeItem(${it.id})">Delete</button>
    `;
        listEl.appendChild(div);
    });

    if (sumTot === 0) {
        overallEl.textContent = "No subjects added yet.";
    } else {
        const overallPct = ((sumAtt / sumTot) * 100).toFixed(1);
        overallEl.innerHTML = `<b>Overall:</b> ${overallPct}% (${sumAtt}/${sumTot})`;
    }
}

function removeItem(id) {
    items = items.filter((it) => it.id !== id);
    save();
}

form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = subjectEl.value.trim();
    const att = Number(attendedEl.value);
    const tot = Number(totalEl.value);

    if (!name || att > tot || tot <= 0) {
        alert("Attended cannot exceed total classes.");
        return;
    }

    items.push({ id: Date.now(), name, att, tot });
    subjectEl.value = "";
    attendedEl.value = "";
    totalEl.value = "";
    save();
});

targetEl.addEventListener("change", () => {
    const val = Number(targetEl.value);
    if (val >= 1 && val <= 100) {
        target = val;
        save();
    }
});

render();