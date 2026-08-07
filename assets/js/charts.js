/* ==========================================================================
   AI-Based Food Waste Management System - Chart.js Render Engine
   ========================================================================== */

const ChartEngine = {
  charts: {},

  // Render Line Chart for Monthly Trends
  renderTrendsChart(canvasId = 'chart-trends') {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;

    if (this.charts[canvasId]) this.charts[canvasId].destroy();

    const ctx = canvas.getContext('2d');
    this.charts[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
        datasets: [
          {
            label: 'Meals Saved (2026)',
            data: [1200, 1900, 3000, 5200, 4800, 6100, 7500, 8900],
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.15)',
            fill: true,
            tension: 0.4,
            borderWidth: 3
          },
          {
            label: 'Waste Reduction Target',
            data: [1500, 2500, 3500, 4500, 5500, 6500, 7500, 8500],
            borderColor: '#3b82f6',
            borderDash: [5, 5],
            fill: false,
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { labels: { color: 'var(--text-primary)' } }
        },
        scales: {
          x: { ticks: { color: 'var(--text-secondary)' }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: { ticks: { color: 'var(--text-secondary)' }, grid: { color: 'rgba(255,255,255,0.05)' } }
        }
      }
    });
  },

  // Render Pie/Doughnut Chart for Categories
  renderCategoryChart(canvasId = 'chart-categories') {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;

    if (this.charts[canvasId]) this.charts[canvasId].destroy();

    const ctx = canvas.getContext('2d');
    this.charts[canvasId] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Cooked Meals', 'Buffet Surplus', 'Bakery', 'Packaged Food', 'Produce'],
        datasets: [{
          data: [42, 24, 15, 12, 7],
          backgroundColor: ['#10b981', '#2563eb', '#8b5cf6', '#f59e0b', '#14b8a6'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'bottom', labels: { color: 'var(--text-primary)' } }
        }
      }
    });
  },

  // Render Bar Chart for Environmental Impact
  renderImpactChart(canvasId = 'chart-impact') {
    const canvas = document.getElementById(canvasId);
    if (!canvas || typeof Chart === 'undefined') return;

    if (this.charts[canvasId]) this.charts[canvasId].destroy();

    const ctx = canvas.getContext('2d');
    this.charts[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['CO₂ Saved (x10kg)', 'Water Saved (x100L)', 'Money Saved (x$10)', 'Meals Served (x100)'],
        datasets: [{
          label: 'Impact Metrics',
          data: [240, 180, 320, 450],
          backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'],
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: { ticks: { color: 'var(--text-secondary)' } },
          y: { ticks: { color: 'var(--text-secondary)' } }
        }
      }
    });
  }
};
