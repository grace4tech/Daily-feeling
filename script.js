// TO STUDY : Highlighting ... saving while typing .... nextMonth .....


//===== CALENDAR =======//

const prevMonth = document.getElementById("prevMonth");
const monthYearOutput = document.getElementById("monthYearOutput");
const nextMonth = document.getElementById("nextMonth");
const daysGrid = document.getElementById("daysGrid");

const feelingInput = document.getElementById("feelingInput");
const quoteOutput = document.getElementById("quote");
const dateOutput = document.getElementById("dateOutput");

const currentDate = new Date();
let feelingNote = JSON.parse(localStorage.getItem("feeling")) || {};

const quotes = [
    "Every feeling you have is trying to tell you something.",
    "Slow down. Breathe. Your emotions matter.",
    "It’s okay to not feel okay today.",
    "Small steps still count, even on heavy days.",
    "Your feelings are valid, even when you can’t explain them.",
    "Be gentle with yourself; you’re doing the best you can.",
    "Today is a new chapter—write it with honesty.",
    "You don’t have to be strong all the time.",
    "Progress is progress, no matter how quiet.",
    "Healing isn’t linear, but every feeling teaches you something.",
    "Let today be a soft reminder to choose yourself.",
    "You’re allowed to feel everything deeply.",
    "Honor your feelings—they help you grow.",
    "Even in tough moments, you are moving forward.",
    "Your mood doesn’t define your worth."
];

let selectedDate = null;
const todayYear = new Date().getFullYear();
const todayMonth = new Date().getMonth();

setInterval(() => {
    quoteOutput.textContent = quotes[Math.floor(Math.random() * quotes.length)];
}, 5000);


function updatePlaceholder() {
    if (feelingInput.innerHTML.trim() === "") {
        feelingInput.classList.add("empty");
    } else {
        feelingInput.classList.remove("empty");
    }
}


function renderFeelings() {
    daysGrid.innerHTML = "";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();
    const today = new Date();
    const todayClean = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    monthYearOutput.textContent = currentDate.toLocaleString("default", {
        month: "long",
        year: "numeric"
    });

    // Disable next month
    if (year === todayYear && month === todayMonth) {
        nextMonth.classList.add("inactive");
    } else {
        nextMonth.classList.remove("inactive");
    }

    // PREVIOUS MONTH FILL
    for (let i = 0; i < firstDayIndex; i++) {
        const div = document.createElement("div");
        div.className = "day inactive";
        div.textContent = prevMonthDays - (firstDayIndex - 1 - i);
        daysGrid.appendChild(div);
    }

    // MAIN DAYS
    for (let i = 1; i <= daysInMonth; i++) {
        const cell = document.createElement("div");
        cell.className = "day";
        cell.textContent = i;

        // Build key
        const m = String(month + 1).padStart(2, "0");
        const d = String(i).padStart(2, "0");
        const key = `${year}-${m}-${d}`;
        cell.dataset.date = key;

        // Determine the cell's actual date
        const cellDate = new Date(year, month, i);

        // Highlight today
        if (cellDate.getTime() === todayClean.getTime()) {
            cell.classList.add("today");
        }

        // Add class only if saved AND not a future date
        if (feelingNote[key] && cellDate <= todayClean) {
            cell.classList.add("added");
        }

        // Click handler (only past and today allowed)
        if (cellDate <= todayClean) {
            cell.addEventListener("click", () => loadDay(key));
        } else {
            cell.classList.add("inactive"); // mark future
        }

        daysGrid.appendChild(cell);
    }

    // Auto-load today
    const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
    if (!selectedDate) selectedDate = todayKey;

    loadDay(selectedDate);
}

function loadDay(key) {
    selectedDate = key;

    const [year, month, day] = key.split("-").map(Number);
    const localDate = new Date(year, month - 1, day);

    const today = new Date();
    const todayClean = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    const isFuture = localDate > todayClean;

    // Update date output
    dateOutput.textContent = localDate.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "2-digit"
    });

    // Load text (if allowed)
    const saved = feelingNote[key];
    feelingInput.innerHTML = saved ? saved.feeling : "";

    // Lock or unlock editor
    if (isFuture) {
        feelingInput.setAttribute("contenteditable", "false");
        feelingInput.classList.add("locked");
    } else {
        feelingInput.setAttribute("contenteditable", "true");
        feelingInput.classList.remove("locked");
    }

    updatePlaceholder();
}

feelingInput.addEventListener("input", () => {

    if (!selectedDate) return;

    const [year, month, day] = selectedDate.split("-").map(Number);
    const localDate = new Date(year, month - 1, day);

    const today = new Date();
    const todayClean = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    // Block typing on future dates
    if (localDate > todayClean) return;

    const text = feelingInput.innerHTML.trim();

    // DELETE FEELING
    if (text.length < 1) {
        delete feelingNote[selectedDate];
        save();

        const cell = document.querySelector(`[data-date="${selectedDate}"]`);
        if (cell) cell.classList.remove("added");

        renderFeelings(); // refresh UI
        updatePlaceholder();
        return;
    }

    // SAVE FEELING
    feelingNote[selectedDate] = { feeling: feelingInput.innerHTML };
    save();

    const cell = document.querySelector(`[data-date="${selectedDate}"]`);
    if (cell) cell.classList.add("added");

    updatePlaceholder();
});

function highlight(color) {
    document.execCommand("hiliteColor", false, color);

    if (!selectedDate) return;
    feelingNote[selectedDate] = { feeling: feelingInput.innerHTML };
    save();
}

function removeHighlight() {
    document.execCommand("hiliteColor", false, "transparent");

    if (!selectedDate) return;
    feelingNote[selectedDate] = { feeling: feelingInput.innerHTML };
    save();
}

function save() {
    localStorage.setItem("feeling", JSON.stringify(feelingNote));
}

prevMonth.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderFeelings();
});

nextMonth.addEventListener("click", () => {
    const isCurrentMonth =
        currentDate.getFullYear() === todayYear &&
        currentDate.getMonth() === todayMonth;

    if (isCurrentMonth) return;

    currentDate.setMonth(currentDate.getMonth() + 1);
    renderFeelings();
});





// INITIAL LOAD
renderFeelings();
updatePlaceholder();
