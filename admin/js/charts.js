/* ═══════════════════════════════════════════════════
   Admin charts.js — Chart.js Visualizations
   ═══════════════════════════════════════════════════ */

// Set Chart.js global defaults
Chart.defaults.color = '#8892a4';
Chart.defaults.borderColor = 'rgba(255,255,255,0.06)';
Chart.defaults.font.family = "'Inter', sans-serif";

/* ─── Monthly Revenue Line Chart ─── */
function createRevenueChart(canvasId, data) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  // Gradient fill
  const gradient = ctx.createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, 'rgba(0, 212, 255, 0.25)');
  gradient.addColorStop(1, 'rgba(0, 212, 255, 0.0)');

  return new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.labels || [],
      datasets: [{
        label: 'Revenue',
        data: data.values || [],
        borderColor: '#00d4ff',
        backgroundColor: gradient,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#00d4ff',
        pointBorderColor: '#080d1a',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => '₹' + Number(ctx.raw).toLocaleString('en-IN'),
          },
          backgroundColor: '#0d1425',
          borderColor: 'rgba(0,212,255,0.2)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 8,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { callback: (v) => '₹' + (v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v) },
        },
        x: { grid: { display: false } },
      },
    },
  });
}

/* ─── Invoice Status Doughnut ─── */
function createStatusDoughnut(canvasId, data) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  // Center text plugin
  const centerTextPlugin = {
    id: 'centerText',
    beforeDraw(chart) {
      const { width, height, ctx: context } = chart;
      context.restore();
      const total = chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
      context.font = "700 24px 'Inter'";
      context.fillStyle = '#f0f6ff';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(total, width / 2, height / 2 - 8);
      context.font = "400 11px 'Inter'";
      context.fillStyle = '#8892a4';
      context.fillText('Total', width / 2, height / 2 + 14);
      context.save();
    },
  };

  return new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: data.labels || ['Paid', 'Pending', 'Unpaid', 'Overdue'],
      datasets: [{
        data: data.values || [0, 0, 0, 0],
        backgroundColor: ['#06ffa5', '#fbbf24', '#00d4ff', '#ff4d6d'],
        borderColor: '#0d1425',
        borderWidth: 3,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { padding: 16, usePointStyle: true, pointStyleWidth: 8 },
        },
        tooltip: {
          backgroundColor: '#0d1425',
          borderColor: 'rgba(0,212,255,0.2)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 8,
        },
      },
    },
    plugins: [centerTextPlugin],
  });
}

/* ─── Top Clients Horizontal Bar ─── */
function createTopClientsChart(canvasId, data) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');

  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.labels || [],
      datasets: [{
        label: 'Revenue',
        data: data.values || [],
        backgroundColor: 'rgba(0, 212, 255, 0.5)',
        borderColor: 'rgba(0, 212, 255, 0.8)',
        borderWidth: 1,
        borderRadius: 4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => '₹' + Number(ctx.raw).toLocaleString('en-IN'),
          },
          backgroundColor: '#0d1425',
          borderColor: 'rgba(0,212,255,0.2)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 8,
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { callback: (v) => '₹' + (v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v) },
        },
        y: { grid: { display: false } },
      },
    },
  });
}
