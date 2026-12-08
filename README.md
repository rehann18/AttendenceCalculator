# BunkSafe • Smart Attendance & Eligibility Calculator

A responsive, client-side web utility that helps students manage semester course attendance, monitor eligibility criteria, evaluate skippable class limits, and calculate recovery schedules to prevent shortages.

---

## 🔗 Live Application

The project is hosted and accessible on GitHub Pages:  
👉 **[https://rehann18.github.io/AttendenceCalculator/](https://rehann18.github.io/AttendenceCalculator/)**

---

## ✨ Features

- **Personalized Onboarding:** Stores student preferences and personalized greeting states locally.
- **Dual Computation Modes:**
  - **Quick Overall Mode:** Immediate calculations from aggregate semester metrics (total attended vs. total conducted).
  - **Subject-Wise Tracker:** Independent tracking for individual subjects with continuous aggregate status updates.
- **Dynamic Policy Target:** Configurable threshold (e.g., 75%, 80%) with automatic recalculation across all active courses.
- **Actionable Threshold Predictions:**
  - **Safe Zone:** Computes the exact number of classes a student can safely miss using a floor calculation.
  - **Shortage Alert:** Computes the exact number of consecutive classes required to restore eligibility using a ceiling calculation.
- **One-Click Daily Updates:** Fast incremental adjustments (`+1 Attended` / `+1 Missed`) directly from course cards.
- **Zero-Backend Privacy:** Uses browser `localStorage` to keep data isolated per device without transmitting personal records across external servers.
- **Visual Feedback:** Lightweight HTML5 canvas particle celebration triggers when reaching eligibility targets.

---

## 📐 Mathematical Formulation

Given:
- $A$: Attended classes
- $T$: Total classes conducted
- $R$: Target attendance percentage expressed as a decimal ($R = \frac{\text{Target}}{100}$)

### 1. Bunk Allowance (Safe Zone: $\frac{A}{T} \ge R$)
Calculates the maximum additional missed classes ($M$) such that attendance stays $\ge R$:
$$\frac{A}{T + M} \ge R \implies M = \left\lfloor \frac{A}{R} - T \right\rfloor$$

### 2. Recovery Requirement (Shortage Zone: $\frac{A}{T} < R$)
Calculates the minimum consecutive future classes ($C$) required to reach target $R$:
$$\frac{A + C}{T + C} \ge R \implies C = \left\lceil \frac{R \cdot T - A}{1 - R} \right\rceil$$

---

## 🛠️ Tech Stack

- **Markup:** HTML5 (semantic elements, responsive viewport)
- **Styling:** CSS3 (Flexbox, CSS Grid, custom color properties, mobile-first design)
- **Scripting:** Modern Vanilla JavaScript (ES6+, DOM API, HTML5 Canvas, `localStorage`)
- **Hosting:** GitHub Pages

---

## 📁 Repository Structure

```text
AttendenceCalculator/
│
├── index.html        # Document structure, modals, forms, and cards
├── style.css         # Typography, layout grids, components, and responsive rules
├── script.js        # Mathematical formulas, event listeners, and localStorage logic
└── README.md         # Documentation and project reference
