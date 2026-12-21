const form = document.getElementById("tts-form");
const textInput = document.getElementById("text-input");
const voiceSelect = document.getElementById("voice-select");
const rateInput = document.getElementById("rate-input");
const rateValue = document.getElementById("rate-value");
const pitchInput = document.getElementById("pitch-input");
const pitchValue = document.getElementById("pitch-value");
const speakBtn = document.getElementById("speak-btn");
const pauseBtn = document.getElementById("pause-btn");
const stopBtn = document.getElementById("stop-btn");
const statusEl = document.getElementById("status");
const warningEl = document.getElementById("support-warning");

const synth = window.speechSynthesis;
let voices = [];

function setStatus(message, isError = false) {
  if (!message) {
    statusEl.textContent = "";
    statusEl.classList.add("hidden");
    statusEl.classList.remove("error");
    statusEl.classList.add("status");
    return;
  }

  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
  statusEl.classList.toggle("status", !isError);
  statusEl.classList.remove("hidden");
}

function setPlaybackButtons(isSpeaking, isPaused = false) {
  pauseBtn.disabled = !isSpeaking;
  stopBtn.disabled = !isSpeaking;
  pauseBtn.textContent = isPaused ? "Resume" : "Pause";
}

function populateVoices() {
  voices = synth.getVoices();
  voiceSelect.textContent = "";

  if (!voices.length) {
    const fallback = document.createElement("option");
    fallback.value = "";
    fallback.textContent = "Default system voice";
    voiceSelect.appendChild(fallback);
    return;
  }

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = `${voice.name} (${voice.lang})${voice.default ? " - Default" : ""}`;
    if (voice.default) {
      option.selected = true;
    }
    voiceSelect.appendChild(option);
  });
}

function updateSliderLabels() {
  rateValue.textContent = `${Number(rateInput.value).toFixed(1)}x`;
  pitchValue.textContent = Number(pitchInput.value).toFixed(1);
}

function handleSpeak(event) {
  event.preventDefault();
  const text = textInput.value.trim();

  if (!text) {
    setStatus("Please enter some text before clicking Speak.", true);
    textInput.focus();
    return;
  }

  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const selectedIndex = Number(voiceSelect.value);

  if (voiceSelect.value !== "" && voices[selectedIndex]) {
    utterance.voice = voices[selectedIndex];
  }

  utterance.rate = Number(rateInput.value);
  utterance.pitch = Number(pitchInput.value);

  utterance.onstart = () => {
    setPlaybackButtons(true, false);
    setStatus("Speaking...");
  };

  utterance.onpause = () => {
    setPlaybackButtons(true, true);
    setStatus("Paused.");
  };

  utterance.onresume = () => {
    setPlaybackButtons(true, false);
    setStatus("Speaking...");
  };

  utterance.onend = () => {
    setPlaybackButtons(false, false);
    setStatus("Finished speaking.");
  };

  utterance.onerror = (err) => {
    if (err.error === "canceled" || err.error === "interrupted") {
      return;
    }
    setPlaybackButtons(false, false);
    setStatus(`Speech error: ${err.error || "unable to speak text"}.`, true);
  };

  synth.speak(utterance);
}

if (!synth || typeof SpeechSynthesisUtterance === "undefined") {
  warningEl.classList.remove("hidden");
  speakBtn.disabled = true;
  pauseBtn.disabled = true;
  stopBtn.disabled = true;
  voiceSelect.disabled = true;
  rateInput.disabled = true;
  pitchInput.disabled = true;
} else {
  populateVoices();
  if (typeof synth.onvoiceschanged !== "undefined") {
    synth.onvoiceschanged = populateVoices;
  }

  rateInput.addEventListener("input", updateSliderLabels);
  pitchInput.addEventListener("input", updateSliderLabels);
  form.addEventListener("submit", handleSpeak);

  pauseBtn.addEventListener("click", () => {
    if (synth.paused) {
      synth.resume();
    } else if (synth.speaking) {
      synth.pause();
    }
  });

  stopBtn.addEventListener("click", () => {
    synth.cancel();
    setPlaybackButtons(false, false);
    setStatus("Stopped.");
  });

  updateSliderLabels();
}
