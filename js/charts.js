// ========================================
// Charts Module - Chart.js Configurations
// ========================================

const Charts = (() => {
  const instances = {};
  const colors = {
    primary: '#6366f1',
    primaryLight: '#818cf8',
    accent: '#22d3ee',
    accentLight: '#67e8f9',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#3b82f6',
    text: '#94a3b8',
    textMuted: '#64748b',
    grid: 'rgba(255, 255, 255, 0.05)',
  };

  // Default chart options
  const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(15, 15, 35, 0.95)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        titleColor: '#f1f5f9',
        bodyColor: '#94a3b8',
        cornerRadius: 8,
        padding: 12,
        titleFont: { family: 'Inter', size: 13, weight: '600' },
        bodyFont: { family: 'Inter', size: 12 },
        displayColors: true,
        boxPadding: 4,
      },
    },
    scales: {
      x: {
        grid: { color: colors.grid, drawBorder: false },
        ticks: { color: colors.textMuted, font: { family: 'Inter', size: 11 }, maxRotation: 0 },
        border: { display: false },
      },
      y: {
        grid: { color: colors.grid, drawBorder: false },
        ticks: { color: colors.textMuted, font: { family: 'Inter', size: 11 } },
        border: { display: false },
      },
    },
    animation: {
      duration: 800,
      easing: 'easeOutQuart',
    },
  };

  // Create gradient
  function createGradient(ctx, color, alpha1 = 0.4, alpha2 = 0.0) {
    const gradient = ctx.createLinearGradient(0, 0, 0, ctx.canvas.height);
    gradient.addColorStop(0, color.replace(')', `, ${alpha1})`).replace('rgb', 'rgba'));
    gradient.addColorStop(1, color.replace(')', `, ${alpha2})`).replace('rgb', 'rgba'));
    return gradient;
  }

  function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // Create line/area chart for traffic
  function createTrafficChart(canvasId, data, metric = 'clicks') {
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const labels = data.map(d => {
      const date = new Date(d.date);
      return `${date.getDate()}/${date.getMonth() + 1}`;
    });

    const gradient1 = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient1.addColorStop(0, hexToRgba(colors.primary, 0.3));
    gradient1.addColorStop(1, hexToRgba(colors.primary, 0.0));

    const gradient2 = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient2.addColorStop(0, hexToRgba(colors.accent, 0.3));
    gradient2.addColorStop(1, hexToRgba(colors.accent, 0.0));

    const datasets = [];

    if (metric === 'clicks' || metric === 'both') {
      datasets.push({
        label: 'Clicks',
        data: data.map(d => d.clicks),
        borderColor: colors.primary,
        backgroundColor: gradient1,
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointBackgroundColor: colors.primary,
        pointHoverBackgroundColor: colors.primary,
        pointBorderColor: 'transparent',
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 2,
      });
    }

    if (metric === 'impressions' || metric === 'both') {
      datasets.push({
        label: 'Impressions',
        data: data.map(d => d.impressions),
        borderColor: colors.accent,
        backgroundColor: gradient2,
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointBackgroundColor: colors.accent,
        pointHoverBackgroundColor: colors.accent,
        pointBorderColor: 'transparent',
        yAxisID: metric === 'both' ? 'y1' : 'y',
      });
    }

    const options = JSON.parse(JSON.stringify(defaultOptions));
    if (metric === 'both') {
      options.scales.y1 = {
        ...options.scales.y,
        position: 'right',
        grid: { display: false },
      };
    }
    options.plugins.legend = { display: datasets.length > 1, labels: { color: colors.text, font: { family: 'Inter', size: 11 }, boxWidth: 12, padding: 16 } };

    instances[canvasId] = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets },
      options,
    });

    return instances[canvasId];
  }

  // Create GA traffic chart (users & sessions)
  function createGATrafficChart(canvasId, data) {
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const labels = data.map(d => {
      const date = new Date(d.date);
      return `${date.getDate()}/${date.getMonth() + 1}`;
    });

    const gradient1 = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient1.addColorStop(0, hexToRgba(colors.success, 0.3));
    gradient1.addColorStop(1, hexToRgba(colors.success, 0.0));

    const gradient2 = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient2.addColorStop(0, hexToRgba(colors.info, 0.2));
    gradient2.addColorStop(1, hexToRgba(colors.info, 0.0));

    const options = JSON.parse(JSON.stringify(defaultOptions));
    options.plugins.legend = { display: true, labels: { color: colors.text, font: { family: 'Inter', size: 11 }, boxWidth: 12, padding: 16 } };

    instances[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Users',
            data: data.map(d => d.users),
            borderColor: colors.success,
            backgroundColor: gradient1,
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointBackgroundColor: colors.success,
          },
          {
            label: 'Sessions',
            data: data.map(d => d.sessions),
            borderColor: colors.info,
            backgroundColor: gradient2,
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointBackgroundColor: colors.info,
          },
        ],
      },
      options,
    });

    return instances[canvasId];
  }

  // Create bar chart for top queries
  function createBarChart(canvasId, labels, data, color = colors.primary) {
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const options = JSON.parse(JSON.stringify(defaultOptions));
    options.indexAxis = 'y';
    options.scales.x.grid.display = false;
    options.plugins.tooltip.callbacks = {
      label: (context) => ` ${context.parsed.x.toLocaleString()}`,
    };

    instances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: hexToRgba(color, 0.6),
          hoverBackgroundColor: hexToRgba(color, 0.8),
          borderColor: color,
          borderWidth: 1,
          borderRadius: 4,
          barPercentage: 0.7,
        }],
      },
      options,
    });

    return instances[canvasId];
  }

  // Create doughnut chart
  function createDoughnutChart(canvasId, labels, data, chartColors = null) {
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const defaultColors = [colors.primary, colors.accent, colors.success, colors.warning, colors.danger, colors.info];
    const bgColors = chartColors || defaultColors;

    instances[canvasId] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: bgColors.map(c => hexToRgba(c, 0.7)),
          hoverBackgroundColor: bgColors,
          borderColor: 'rgba(10, 10, 26, 0.8)',
          borderWidth: 3,
          hoverOffset: 8,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: colors.text,
              font: { family: 'Inter', size: 11 },
              padding: 16,
              boxWidth: 12,
              boxHeight: 12,
              borderRadius: 3,
              useBorderRadius: true,
            },
          },
          tooltip: {
            ...defaultOptions.plugins.tooltip,
            callbacks: {
              label: (context) => {
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const pct = ((context.parsed / total) * 100).toFixed(1);
                return ` ${context.label}: ${pct}% (${context.parsed.toLocaleString()})`;
              },
            },
          },
        },
        animation: { duration: 800, easing: 'easeOutQuart' },
      },
    });

    return instances[canvasId];
  }

  // Update realtime mini chart
  const realtimeHistory = [];
  function updateRealtimeChart(data) {
    realtimeHistory.push(data.activeUsers || 0);
    if (realtimeHistory.length > 20) realtimeHistory.shift();

    const canvasId = 'realtime-mini-chart';
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, hexToRgba(colors.accent, 0.4));
    gradient.addColorStop(1, hexToRgba(colors.accent, 0.0));

    instances[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: realtimeHistory.map((_, i) => ''),
        datasets: [{
          data: realtimeHistory,
          borderColor: colors.accent,
          backgroundColor: gradient,
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 0,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: {
          x: { display: false },
          y: { display: false, beginAtZero: true },
        },
        animation: { duration: 300 },
      },
    });
  }

  // Destroy a specific chart
  function destroyChart(id) {
    if (instances[id]) {
      instances[id].destroy();
      delete instances[id];
    }
  }

  // Destroy all charts
  function destroyAll() {
    Object.keys(instances).forEach(destroyChart);
  }

  // Alias for GA traffic chart
  function createGAChart(canvasId, data) {
    return createGATrafficChart(canvasId, data);
  }

  // Generic line chart for multiple datasets
  function createLineChart(canvasId, labels, datasets, options = {}) {
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const chartOptions = JSON.parse(JSON.stringify(defaultOptions));
    chartOptions.plugins.legend = { display: true, labels: { color: colors.text, font: { family: 'Inter', size: 11 }, boxWidth: 12, padding: 16 } };
    if (options.reverse) {
      chartOptions.scales.y.reverse = true;
    }

    const chartDatasets = datasets.map(ds => {
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, hexToRgba(ds.color || colors.primary, 0.2));
      gradient.addColorStop(1, hexToRgba(ds.color || colors.primary, 0.0));
      return {
        label: ds.label,
        data: ds.data,
        borderColor: ds.color || colors.primary,
        backgroundColor: gradient,
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointBackgroundColor: ds.color || colors.primary,
      };
    });

    instances[canvasId] = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets: chartDatasets },
      options: chartOptions,
    });

    return instances[canvasId];
  }

  return {
    createTrafficChart,
    createGATrafficChart,
    createGAChart,
    createBarChart,
    createDoughnutChart,
    createLineChart,
    updateRealtimeChart,
    destroyChart,
    destroyAll,
  };
})();
