// Trình phát giọng đọc tiếng Việt (Web Speech API) + Hộp nhạc ru ngủ & âm thanh thiên nhiên 100% offline (Web Audio API)

class BedtimeAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.currentSound = 'none'; // 'none' | 'lullaby' | 'rain' | 'waves'
    this.volume = 0.4;
    this.lullabyTimer = null;
    this.noiseNode = null;
    this.speechRate = 0.85;
    this.isSpeaking = false;
    this.voiceEl = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.35;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setVolume(val) {
    this.volume = Math.max(0.05, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.35, this.ctx.currentTime, 0.12);
    }
  }

  stopAmbient() {
    if (this.lullabyTimer) {
      clearInterval(this.lullabyTimer);
      this.lullabyTimer = null;
    }
    if (this.noiseNode) {
      try {
        this.noiseNode.stop();
        this.noiseNode.disconnect();
      } catch { /* ignore */ }
      this.noiseNode = null;
    }
    this.currentSound = 'none';
  }

  playAmbient(mode) {
    this.stopAmbient();
    if (mode === 'none') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.currentSound = mode;

    if (mode === 'lullaby') {
      // Giai điệu hộp nhạc ngũ cung dịu êm
      const notes = [
        261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 293.66,
        261.63, 392.0, 329.63, 293.66, 261.63, 0, 329.63, 392.0,
      ];
      let idx = 0;
      const playNote = () => {
        if (this.currentSound !== 'lullaby' || !this.ctx) return;
        const freq = notes[idx % notes.length];
        idx += 1;
        if (!freq) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;

        const now = this.ctx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.45, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 1.6);
      };
      playNote();
      this.lullabyTimer = setInterval(playNote, 920);
      return;
    }

    // Tạo nhiễu trắng lọc dịu cho tiếng mưa hoặc sóng biển
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = data[i];
      data[i] *= 2.8;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = mode === 'rain' ? 950 : 380;

    source.connect(filter);
    filter.connect(this.masterGain);
    source.start();
    this.noiseNode = source;
  }

  fadeOutAll() {
    this.stopSpeech();
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.5);
      setTimeout(() => {
        this.stopAmbient();
        if (this.masterGain && this.ctx) {
          this.masterGain.gain.value = this.volume * 0.35;
        }
      }, 1400);
    } else {
      this.stopAmbient();
    }
  }

  getVietnameseVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    return (
      voices.find((v) => /^vi/i.test(v.lang) && /female|linh|an|hoai|my/i.test(v.name)) ||
      voices.find((v) => /^vi/i.test(v.lang)) ||
      null
    );
  }

  speak(text, { audioKey, onEnd, onStart, onError } = {}) {
    this.stopSpeech();

    const fallbackWebSpeech = () => {
      if (!('speechSynthesis' in window)) {
        if (onError) onError('Trình duyệt chưa hỗ trợ giọng đọc tự động.');
        return false;
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'vi-VN';
      utter.rate = this.speechRate;
      utter.pitch = 1.0;

      const voice = this.getVietnameseVoice();
      if (voice) utter.voice = voice;

      utter.onstart = () => {
        this.isSpeaking = true;
        if (onStart) onStart();
      };
      utter.onend = () => {
        this.isSpeaking = false;
        if (onEnd) onEnd();
      };
      utter.onerror = () => {
        this.isSpeaking = false;
        if (onError) onError();
      };

      window.speechSynthesis.speak(utter);
      return true;
    };

    // Ưu tiên phát file MP3 VieNeu-TTS offline nếu có audioKey
    if (audioKey) {
      const el = new Audio(`./assets/audio/${audioKey}.mp3`);
      el.playbackRate = Math.max(0.75, Math.min(1.25, this.speechRate));
      this.voiceEl = el;

      el.onplay = () => {
        this.isSpeaking = true;
        if (onStart) onStart();
      };
      el.onended = () => {
        this.isSpeaking = false;
        this.voiceEl = null;
        if (onEnd) onEnd();
      };
      el.onerror = () => {
        this.voiceEl = null;
        this.isSpeaking = false;
        fallbackWebSpeech();
      };

      el.play().catch(() => {
        this.voiceEl = null;
        this.isSpeaking = false;
        fallbackWebSpeech();
      });
      return true;
    }

    return fallbackWebSpeech();
  }

  stopSpeech() {
    this.isSpeaking = false;
    if (this.voiceEl) {
      try {
        this.voiceEl.onended = null;
        this.voiceEl.onerror = null;
        this.voiceEl.pause();
        this.voiceEl.currentTime = 0;
      } catch { /* ignore */ }
      this.voiceEl = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch { /* ignore */ }
    }
  }
}

export const audioEngine = new BedtimeAudioEngine();
