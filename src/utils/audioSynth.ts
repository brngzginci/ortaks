// Retro 8-bit Chiptune Audio Synthesizer using Web Audio API

class AudioSynth {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private musicInterval: number | null = null;
  private currentTempo: number = 135; // BPM
  private currentTrack: "none" | "game" | "final" = "none";
  private currentBeatIndex: number = 0;

  // Melody definition for Game screen (müzik 1) - Sweet romantic chiptune
  private gameMelody = [
    { note: "E4", dur: 1 }, { note: "G4", dur: 1 }, { note: "C5", dur: 1 }, { note: "B4", dur: 1 },
    { note: "A4", dur: 2 }, { note: "G4", dur: 2 },
    { note: "F4", dur: 1 }, { note: "A4", dur: 1 }, { note: "D5", dur: 1 }, { note: "C5", dur: 1 },
    { note: "B4", dur: 2 }, { note: "G4", dur: 2 },
    { note: "C5", dur: 2 }, { note: "E4", dur: 2 }, { note: "F4", dur: 1 }, { note: "G4", dur: 1 }, { note: "A4", dur: 2 },
    { note: "D4", dur: 2 }, { note: "G4", dur: 2 }, { note: "B4", dur: 2 }, { note: "C5", dur: 4 }
  ];

  // Melody definition for Final Screen (müzik 2) - Beautiful romantic slow chiptune
  private finalMelody = [
    { note: "C4", dur: 2 }, { note: "E4", dur: 2 }, { note: "G4", dur: 2 }, { note: "C5", dur: 2 },
    { note: "A4", dur: 2 }, { note: "F4", dur: 2 }, { note: "A4", dur: 2 }, { note: "C5", dur: 2 },
    { note: "G4", dur: 4 }, { note: "E4", dur: 4 },
    { note: "D4", dur: 2 }, { note: "F4", dur: 2 }, { note: "B4", dur: 2 }, { note: "D5", dur: 2 },
    { note: "C5", dur: 6 }, { note: "G4", dur: 2 },
    { note: "E4", dur: 2 }, { note: "G4", dur: 2 }, { note: "C5", dur: 2 }, { note: "E5", dur: 2 },
    { note: "D5", dur: 4 }, { note: "B4", dur: 4 }, { note: "C5", dur: 8 }
  ];

  // Map note names to frequencies
  private noteFrequencies: { [key: string]: number } = {
    "C4": 261.63, "D4": 293.66, "E4": 329.63, "F4": 349.23, "G4": 392.00, "A4": 440.00, "B4": 493.88,
    "C5": 523.25, "D5": 587.33, "E5": 659.25, "F5": 698.46, "G5": 783.99, "A5": 880.00, "B5": 987.77,
    "C6": 1046.50
  };

  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  public toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopMusic();
    } else {
      if (this.currentTrack !== "none") {
        this.playMusic(this.currentTrack);
      }
    }
    return this.isMuted;
  }

  public getMuteState(): boolean {
    return this.isMuted;
  }

  // Play a single synthesized beep
  private playBeep(freq: number, duration: number, type: OscillatorType = "square", volume: number = 0.08) {
    if (this.isMuted || !this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      // Smooth volume envelope to prevent clicking
      gainNode.gain.setValueAtTime(volume, this.ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.error("Audio beep playing error:", e);
    }
  }

  // Play "Correct Answer" SFX
  public playCorrectSFX() {
    this.initCtx();
    if (this.isMuted) return;

    const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
    const timeStep = 0.08;

    notes.forEach((freq, index) => {
      setTimeout(() => {
        this.playBeep(freq, 0.25, "triangle", 0.15);
      }, index * timeStep * 1000);
    });
  }

  // Play "Wrong Answer" SFX
  public playWrongSFX() {
    this.initCtx();
    if (this.isMuted) return;

    const baseFreq = 220.00; // A3
    try {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(baseFreq, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(110.00, this.ctx.currentTime + 0.3); // Pitch bend down

      gainNode.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.3);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    } catch (e) {
      console.error("Wrong SFX playing error:", e);
    }
  }

  // Play "Hearts Spray" SFX
  public playHeartSFX() {
    this.initCtx();
    if (this.isMuted) return;
    this.playBeep(783.99 + Math.random() * 200, 0.15, "sine", 0.08); // High cute sparkle
  }

  // Stop background music loop
  public stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  // Play background music loop (either 'game' or 'final')
  public playMusic(track: "game" | "final") {
    this.initCtx();
    this.stopMusic();
    this.currentTrack = track;
    this.currentBeatIndex = 0;

    if (this.isMuted) return;

    const melody = track === "game" ? this.gameMelody : this.finalMelody;
    const tempo = track === "game" ? 140 : 110; // BPM
    const beatDuration = 60 / tempo; // Duration of one beat in seconds

    const playNextNote = () => {
      if (this.isMuted || this.currentTrack !== track) return;

      const noteObj = melody[this.currentBeatIndex];
      const freq = this.noteFrequencies[noteObj.note];
      const actualDuration = noteObj.dur * beatDuration;

      // Triangle wave for a smoother, warmer background melody
      this.playBeep(freq, actualDuration - 0.02, track === "game" ? "triangle" : "sine", 0.08);

      // Progress beat index
      this.currentBeatIndex = (this.currentBeatIndex + 1) % melody.length;

      // Schedule next note
      this.musicInterval = window.setTimeout(playNextNote, actualDuration * 1000);
    };

    playNextNote();
  }
}

export const audioSynth = new AudioSynth();
