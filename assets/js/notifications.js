/* ==========================================================================
   AI-Based Food Waste Management System - Browser & Sound Notifications
   ========================================================================== */

const Notifications = {
  // Request Browser Notification Permission
  async requestPermission() {
    if ('Notification' in window && Notification.permission !== 'granted') {
      await Notification.permission();
    }
  },

  // Trigger Native Browser Notification
  show(title, options = {}) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        icon: 'assets/icons/icon-192.png',
        badge: 'assets/icons/icon-192.png',
        ...options
      });
    }
    this.playChime();
  },

  // Web Audio API Synthetic Chime Generator (No external audio file needed!)
  playChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.2); // A5

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {
      console.warn('Audio chime playback omitted:', e);
    }
  }
};
