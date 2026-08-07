/* ==========================================================================
   AI-Based Food Waste Management System - Settings & Data Portability Module
   ========================================================================== */

const SettingsManager = {
  currentLang: 'en',

  init() {
    this.currentLang = localStorage.getItem('ai_food_lang') || 'en';
    const langSelect = document.getElementById('setting-lang');
    if (langSelect) {
      langSelect.value = this.currentLang;
      langSelect.addEventListener('change', (e) => this.setLanguage(e.target.value));
    }
  },

  setLanguage(langCode) {
    this.currentLang = langCode;
    localStorage.setItem('ai_food_lang', langCode);
    App.showToast(`Language set to ${langCode.toUpperCase()}`, 'info');
    this.applyTranslations();
  },

  applyTranslations() {
    const dict = Utils.translations[this.currentLang] || Utils.translations.en;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });
  },

  // Export Full Database as JSON Backup
  async exportJSONBackup() {
    const users = await dbManager.getStore('users');
    const donations = await dbManager.getStore('donations');
    const requests = await dbManager.getStore('requests');

    const backupData = {
      version: '1.0',
      timestamp: new Date().toISOString(),
      users,
      donations,
      requests
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `food_rescue_ai_backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    App.showToast('Database exported as JSON Backup', 'success');
  },

  // Import Database from JSON Backup
  importJSONBackup(fileInput) {
    const file = fileInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.users) {
          for (const u of data.users) await dbManager.saveItem('users', u);
        }
        if (data.donations) {
          for (const d of data.donations) await dbManager.saveItem('donations', d);
        }
        App.showToast('Data Backup Imported Successfully!', 'success');
        setTimeout(() => window.location.reload(), 1200);
      } catch (err) {
        App.showToast('Invalid JSON Backup file format', 'error');
      }
    };
    reader.readAsText(file);
  },

  // Export Donations to CSV File
  async exportCSV() {
    const donations = await dbManager.getStore('donations');
    if (!donations || donations.length === 0) {
      App.showToast('No donations available to export', 'warning');
      return;
    }

    const headers = ['ID', 'Food Name', 'Donor Name', 'Category', 'Quantity', 'Weight (kg)', 'Freshness (%)', 'Status', 'Cooking Time'];
    const rows = donations.map(d => [
      d.id,
      `"${d.foodName}"`,
      `"${d.donorName}"`,
      d.category,
      d.quantity,
      d.weightKg,
      d.freshnessScore,
      d.status,
      d.cookingTime
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `food_donations_export_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    App.showToast('Donations exported to CSV file', 'success');
  }
};
