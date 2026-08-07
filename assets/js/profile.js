/* ==========================================================================
   AI-Based Food Waste Management System - Profile & Gamification Module
   ========================================================================== */

const ProfileModule = {
  init() {
    this.renderProfile();
  },

  renderProfile() {
    const user = Auth.getCurrentUser() || {
      name: 'Guest User',
      email: 'guest@foodrescue.ai',
      role: 'volunteer',
      points: 450,
      photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      badge: 'Gold Hero'
    };

    const nameEl = document.getElementById('profile-name');
    const emailEl = document.getElementById('profile-email');
    const roleEl = document.getElementById('profile-role');
    const ptsEl = document.getElementById('profile-points');
    const photoEl = document.getElementById('profile-photo-img');

    if (nameEl) nameEl.textContent = user.name;
    if (emailEl) emailEl.textContent = user.email;
    if (roleEl) roleEl.textContent = user.role.toUpperCase();
    if (ptsEl) ptsEl.textContent = user.points || 0;
    if (photoEl) photoEl.src = user.photo || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150';

    this.renderBadges(user.points || 0);
  },

  renderBadges(points) {
    const container = document.getElementById('profile-badges-container');
    if (!container) return;

    const badges = [
      { name: 'Bronze Saver', pts: 50, icon: 'fa-award', color: '#b45309' },
      { name: 'Silver Guardian', pts: 250, icon: 'fa-shield-alt', color: '#94a3b8' },
      { name: 'Gold Hero', pts: 500, icon: 'fa-crown', color: '#f59e0b' },
      { name: 'Planet Champion', pts: 1000, icon: 'fa-globe-americas', color: '#10b981' }
    ];

    container.innerHTML = badges.map(b => {
      const unlocked = points >= b.pts;
      return `
        <div class="glass-card flex-center flex-column gap-1" style="text-align:center; opacity: ${unlocked ? 1 : 0.4};">
          <div style="width:60px; height:60px; border-radius:50%; background:${b.color}; color:white; font-size:1.8rem;" class="flex-center">
            <i class="fas ${b.icon}"></i>
          </div>
          <h5 style="font-size:0.95rem; margin-top:0.25rem;">${b.name}</h5>
          <span style="font-size:0.75rem; color:var(--text-muted);">${unlocked ? 'Unlocked' : `Requires ${b.pts} pts`}</span>
        </div>
      `;
    }).join('');
  }
};
