// ---------- DOM elements ----------
const dateInput = document.getElementById("target-datetime");
const startButton = document.getElementById("start-btn");
const resetButton = document.getElementById("reset-btn");
const message = document.getElementById("message");
const status = document.getElementById("status");
const statusText = document.getElementById("status-text");
const targetDisplay = document.getElementById("target-display");

const valueElements = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds")
};

// Keeps track of the active timer so that only one interval can run at a time.
let countdownInterval = null;
let targetDate = null;

// ---------- Helper functions ----------
function setValues(days, hours, minutes, seconds) {
  // padStart keeps every value two digits wide, e.g. 07 instead of 7.
  valueElements.days.textContent = String(days).padStart(2, "0");
  valueElements.hours.textContent = String(hours).padStart(2, "0");
  valueElements.minutes.textContent = String(minutes).padStart(2, "0");
  valueElements.seconds.textContent = String(seconds).padStart(2, "0");
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = type ? `message ${type}` : "message";
}

function setRunning(isRunning) {
  status.classList.toggle("running", isRunning);
  statusText.textContent = isRunning ? "Countdown is running" : "Timer is not running";
}

function stopCountdown() {
  if (countdownInterval !== null) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
}

function formatTargetDate(date) {
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

// ---------- Countdown logic ----------
function updateCountdown() {
  const remainingTime = targetDate.getTime() - Date.now();

  // The target has been reached (or passed), so stop the timer.
  if (remainingTime <= 0) {
    stopCountdown();
    setValues(0, 0, 0, 0);
    setRunning(false);
    showMessage("Time's Up! The countdown has ended.", "success");
    targetDisplay.textContent = `Target reached: ${formatTargetDate(targetDate)}`;
    return;
  }

  // Convert milliseconds into days, hours, minutes and seconds.
  const totalSeconds = Math.floor(remainingTime / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  setValues(days, hours, minutes, seconds);
}

function startCountdown() {
  const selectedValue = dateInput.value;

  // Validation: a date and time must be selected.
  if (!selectedValue) {
    showMessage("Please select a date and time to start the countdown.", "error");
    dateInput.focus();
    return;
  }

  targetDate = new Date(selectedValue);

  // Validation: the selected date must be valid and in the future.
  if (Number.isNaN(targetDate.getTime())) {
    showMessage("Please enter a valid date and time.", "error");
    return;
  }

  if (targetDate.getTime() <= Date.now()) {
    showMessage("Please select a future date and time.", "error");
    dateInput.focus();
    return;
  }

  // Clear any existing timer before starting a new one.
  stopCountdown();

  showMessage("", "");
  targetDisplay.textContent = `Counting down to: ${formatTargetDate(targetDate)}`;
  setRunning(true);

  // Show the first result immediately, then update once per second.
  updateCountdown();
  if (countdownInterval === null) {
    countdownInterval = setInterval(updateCountdown, 1000);
  }
}

function resetCountdown() {
  stopCountdown();
  targetDate = null;
  dateInput.value = "";
  setValues(0, 0, 0, 0);
  setRunning(false);
  showMessage("", "");
  targetDisplay.textContent = "No target selected yet";
}

// ---------- Event listeners ----------
startButton.addEventListener("click", startCountdown);
resetButton.addEventListener("click", resetCountdown);

// Clear old messages when the user chooses a new date.
dateInput.addEventListener("change", () => {
  if (message.classList.contains("error")) {
    showMessage("", "");
  }
});
