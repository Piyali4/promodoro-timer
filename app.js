(() => {
  const WORK_SECONDS = 25 * 60;
  const BREAK_SECONDS = 5 * 60;

  const timeDisplay = document.getElementById("time-display");
  const sessionText = document.getElementById("session-text");
  const completedCount = document.getElementById("completed-count");
  const startBtn = document.getElementById("start-btn");
  const pauseBtn = document.getElementById("pause-btn");
  const resumeBtn = document.getElementById("resume-btn");
  const resetBtn = document.getElementById("reset-btn");

  if (
    !timeDisplay ||
    !sessionText ||
    !completedCount ||
    !startBtn ||
    !pauseBtn ||
    !resumeBtn ||
    !resetBtn
  ) {
    return;
  }

  let secondsLeft = WORK_SECONDS;
  let completedPomodoros = 0;
  let currentSession = "work";
  let timerId = null;
  let isRunning = false;
  let isPaused = false;
  let audioContext = null;

  function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  function ensureAudio() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return;
    }

    if (!audioContext) {
      audioContext = new AudioCtx();
    }

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }
  }

  function playBell() {
    if (!audioContext || audioContext.state !== "running") {
      return;
    }

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = "triangle";
    oscillator.frequency.value = 880;
    gainNode.gain.value = 0.08;
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.35);

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.35);
  }

  function updateDisplay() {
    timeDisplay.textContent = formatTime(secondsLeft);
    completedCount.textContent = String(completedPomodoros);
  }

  function updateSessionText(customText) {
    if (customText) {
      sessionText.textContent = customText;
      return;
    }

    if (isRunning) {
      sessionText.textContent =
        currentSession === "work" ? "Focus on your work session" : "Break Time is running";
      return;
    }

    if (isPaused) {
      sessionText.textContent =
        currentSession === "work" ? "Work Time paused" : "Break Time paused";
      return;
    }

    sessionText.textContent =
      currentSession === "work" ? "Click Start for Work Time" : "Click Start for Break Time";
  }

  function updateButtons() {
    startBtn.disabled = isRunning || isPaused;
    pauseBtn.disabled = !isRunning;
    resumeBtn.disabled = !isPaused;
    resetBtn.disabled = false;
  }

  function clearTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function tick() {
    if (secondsLeft > 0) {
      secondsLeft -= 1;
      updateDisplay();
      return;
    }

    clearTimer();
    isRunning = false;
    isPaused = false;
    playBell();

    if (currentSession === "work") {
      completedPomodoros += 1;
      currentSession = "break";
      secondsLeft = BREAK_SECONDS;
      updateDisplay();
      updateSessionText("Work session completed. Break started!");
      startTimer();
      return;
    }

    currentSession = "work";
    secondsLeft = WORK_SECONDS;
    updateDisplay();
    updateSessionText("Break completed. Work session started!");
    startTimer();
  }

  function startTimer() {
    if (isRunning || isPaused) {
      return;
    }

    ensureAudio();
    isRunning = true;
    updateButtons();
    updateSessionText();

    timerId = setInterval(tick, 1000);
  }

  function pauseTimer() {
    if (!isRunning) {
      return;
    }

    clearTimer();
    isRunning = false;
    isPaused = true;
    updateButtons();
    updateSessionText();
  }

  function resumeTimer() {
    if (!isPaused) {
      return;
    }

    ensureAudio();
    isPaused = false;
    isRunning = true;
    updateButtons();
    updateSessionText();

    timerId = setInterval(tick, 1000);
  }

  function resetTimer() {
    clearTimer();
    currentSession = "work";
    secondsLeft = WORK_SECONDS;
    isRunning = false;
    isPaused = false;
    updateDisplay();
    updateButtons();
    updateSessionText("Click Start for Work Time");
  }

  startBtn.addEventListener("click", startTimer);
  pauseBtn.addEventListener("click", pauseTimer);
  resumeBtn.addEventListener("click", resumeTimer);
  resetBtn.addEventListener("click", resetTimer);

  document.addEventListener("keydown", (event) => {
    if (event.code === "Space") {
      event.preventDefault();
      if (isRunning) {
        pauseTimer();
      } else if (isPaused) {
        resumeTimer();
      } else {
        startTimer();
      }
      return;
    }

    if (event.key.toLowerCase() === "r") {
      resetTimer();
    }
  });

  updateDisplay();
  updateButtons();
})();
