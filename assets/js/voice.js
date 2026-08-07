/* ==========================================================================
   AI-Based Food Waste Management System - Voice Commands & Speech Feedback
   ========================================================================== */

const VoiceAssistant = {
  recognition: null,
  isListening: false,

  init() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        App.showToast(`Voice Command Recognized: "${transcript}"`, 'info');
        this.processCommand(transcript);
        this.stop();
      };

      this.recognition.onerror = (e) => {
        console.warn('Voice Recognition Error:', e.error);
        this.stop();
      };

      this.recognition.onend = () => {
        this.stop();
      };
    }
  },

  toggle() {
    if (!this.recognition) {
      this.init();
    }
    if (!this.recognition) {
      App.showToast('Speech Recognition API is not supported in this browser.', 'warning');
      return;
    }

    if (this.isListening) {
      this.stop();
    } else {
      this.start();
    }
  },

  start() {
    try {
      this.recognition.start();
      this.isListening = true;
      const fab = document.getElementById('fab-voice');
      if (fab) fab.classList.add('listening');
      this.speak('Listening for your voice command...');
    } catch (e) {
      console.warn('Error starting speech:', e);
    }
  },

  stop() {
    this.isListening = false;
    const fab = document.getElementById('fab-voice');
    if (fab) fab.classList.remove('listening');
  },

  speak(text) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // stop prior speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  },

  processCommand(cmd) {
    if (cmd.includes('donate') || cmd.includes('add food')) {
      this.speak('Navigating to Food Donation Form.');
      window.location.href = 'donor.html';
    } else if (cmd.includes('map') || cmd.includes('route')) {
      this.speak('Opening Volunteer Delivery Map.');
      window.location.href = 'volunteer.html';
    } else if (cmd.includes('dark mode') || cmd.includes('light mode') || cmd.includes('theme')) {
      this.speak('Toggling interface theme.');
      App.toggleTheme();
    } else if (cmd.includes('dashboard')) {
      this.speak('Opening Main Dashboard.');
      window.location.href = 'dashboard.html';
    } else if (cmd.includes('report')) {
      this.speak('Opening PDF Report Engine.');
      window.location.href = 'reports.html';
    } else if (cmd.includes('settings')) {
      this.speak('Opening Application Settings.');
      window.location.href = 'settings.html';
    } else {
      this.speak(`Command ${cmd} received. Checking system options.`);
    }
  }
};
