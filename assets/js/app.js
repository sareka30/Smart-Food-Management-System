/* ==========================================================================
   AI-Based Food Waste Management System - Main Application Orchestrator
   ========================================================================== */

const App = {
  themeKey: 'ai_food_theme',

  init() {
    this.applyTheme();
    this.registerServiceWorker();
    this.renderVoiceFAB();
    this.renderHeaderNav();
  },

  // Apply Stored Theme (Dark / Light)
  applyTheme() {
    const savedTheme = localStorage.getItem(this.themeKey) || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
  },

  // Toggle Dark/Light Mode
  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(this.themeKey, next);
    this.showToast(`Switched to ${next.toUpperCase()} Theme`, 'info');
  },

  // Toast Notification System
  showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    let iconClass = 'fa-check-circle';
    if (type === 'error') iconClass = 'fa-exclamation-triangle';
    if (type === 'info') iconClass = 'fa-info-circle';
    if (type === 'warning') iconClass = 'fa-exclamation-circle';

    toast.innerHTML = `
      <i class="fas ${iconClass}" style="font-size:1.2rem;"></i>
      <div style="flex:1;">
        <div style="font-size:0.9rem; font-weight:600;">${Utils.sanitizeHTML(message)}</div>
      </div>
    `;

    container.appendChild(toast);
    Notifications.playChime();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  },

  // Register PWA Service Worker
  registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js')
        .then(() => console.log('Service Worker Registered Successfully'))
        .catch(err => console.warn('Service Worker Registration Failed:', err));
    }
  },

  // Render Floating Action Button for Voice Assistant
  renderVoiceFAB() {
    if (document.getElementById('fab-voice')) return;
    const fab = document.createElement('button');
    fab.id = 'fab-voice';
    fab.className = 'fab-voice';
    fab.title = 'Click for AI Voice Assistant';
    fab.innerHTML = `<i class="fas fa-microphone"></i>`;
    fab.onclick = () => VoiceAssistant.toggle();
    document.body.appendChild(fab);
  },

  // Synchronize Active Header Nav Link
  renderHeaderNav() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const links = document.querySelectorAll('.nav-link');
    links.forEach(l => {
      const href = l.getAttribute('href');
      if (href === currentPage) l.classList.add('active');
    });
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
