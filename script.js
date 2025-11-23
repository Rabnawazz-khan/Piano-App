const keys = document.querySelectorAll(".key");

// Frequencies for each note (C4 scale)
const noteFreq = {"C": 261.63,"C#": 277.18,"D": 293.66,"D#": 311.13,"E": 329.63,
                  "F": 349.23,"F#": 369.99,"G": 392.00,"G#": 415.30,"A": 440.00,
                  "A#": 466.16,"B": 493.88};

// Recording system
let isRecording = false;
let recordedNotes = [];
let startTime = 0;

// Clicking keys
keys.forEach((key) => {
  key.addEventListener("click", () => playNote(key.dataset.note, key));
});

// MAIN PLAY FUNCTION
function playNote(note, keyElement) {
  generateTone(noteFreq[note]); // Play generated tone

  // Key press animation
  keyElement.classList.add("active");
  setTimeout(() => keyElement.classList.remove("active"), 150);

  // Save in recording
  if (isRecording) {
    recordedNotes.push({
      note: note,
      time: Date.now() - startTime,
    });
  }
}

// PLAY TONE 
function generateTone(freq) {
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.type = "sine";         // Tone type
  oscillator.frequency.value = freq; // Frequency per key

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  oscillator.start();
  gainNode.gain.exponentialRampToValueAtTime(
    0.0001,
    audioCtx.currentTime + 0.4 // Fade out
  );
  oscillator.stop(audioCtx.currentTime + 0.4);
}

// KEYBOARD CONTROLS (A,S,D,F etc.)
document.addEventListener("keydown", (e) => {
  const pressedKey = e.key.toLowerCase();
  const targetKey = document.querySelector(`.key[data-key="${pressedKey}"]`);

  if (targetKey) {
    playNote(targetKey.dataset.note, targetKey);
  }
});

// RECORD BUTTON
document.getElementById("recordBtn").addEventListener("click", () => {
  isRecording = true;
  recordedNotes = [];
  startTime = Date.now();

  document.getElementById("recordBtn").textContent = "⏺ Recording...";
  document.getElementById("playBtn").disabled = true;
  document.getElementById("clearBtn").disabled = true;
});

// PLAY RECORDING
document.getElementById("playBtn").addEventListener("click", () => {
  recordedNotes.forEach((item) => {
    setTimeout(() => {
      const key = [...keys].find((k) => k.dataset.note === item.note);
      if (key) playNote(item.note, key);
    }, item.time);
  });
});

// CLEAR RECORDING
document.getElementById("clearBtn").addEventListener("click", () => {
  recordedNotes = [];
  alert("Recording cleared!");
});

// STOP RECORDING WHEN USER RELEASES
document.addEventListener("mouseup", () => {
  if (isRecording) {
    isRecording = false;

    document.getElementById("recordBtn").textContent = "⏺ Start Recording";
    document.getElementById("playBtn").disabled = false;
    document.getElementById("clearBtn").disabled = false;
  }
});
