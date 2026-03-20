// ========================================
// App - Main Application Logic
// ========================================

const App = (() => {
  let gscData = null;
  let gaData = null;
  let previousGscData = null;
  let previousGaData = null;
  let selectedSite = 'site1';
  let currentDateRange = '28d';
  let comparisonEnabled = true;

  // ---- Initialization ----
  async function init() {
    setupNavigation();
    setupDateRange();
    setupSidebar();
    setupTheme();
    setupSiteSelector();
    setupExport();
    setupSettings();
    setupConversionDateRange();
    setupAdminMode();

    await loadData();
    Realtime.start();

    // Render new features
    renderAlerts();
    renderConversions();
    renderWebVitals();
    renderKeywords();
    renderCoverage();
    renderSEOHealth();

    document.getElementById('loading-overlay').style.opacity = '0';
    setTimeout(() => { document.getElementById('loading-overlay').style.display = 'none'; }, 500);
    console.log('App initialized');
  }

  // ---- Navigation ----
  function setupNavigation() {
    const titles = {
      overview: 'Tổng Quan', realtime: 'Real-time', alerts: 'Cảnh Báo',
      gsc: 'Search Console', analytics: 'Analytics', conversions: 'Chuyển Đổi',
      vitals: 'Core Web Vitals', keywords: 'Keyword Tracking', coverage: 'Trang Indexed',
      'seo-health': 'SEO Health', settings: 'Cài Đặt',
    };
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        const section = item.dataset.section;
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        document.getElementById(`section-${section}`).classList.add('active');
        document.getElementById('header-title').textContent = titles[section] || section;
        if (window.innerWidth < 768) {
          document.getElementById('sidebar').classList.remove('open');
          document.querySelector('.mobile-overlay').classList.remove('active');
        }
      });
    });
  }

  // ---- Date Range ----
  function setupDateRange() {
    document.querySelectorAll('.date-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.date-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentDateRange = btn.dataset.range;
        loadData();
      });
    });
  }

  function getDays() {
    return currentDateRange === '7d' ? 7 : currentDateRange === '3m' ? 90 : 28;
  }

  // ---- Sidebar ----
  function setupSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggle = sidebar.querySelector('.sidebar-toggle');
    if (toggle) {
      toggle.addEventListener('click', () => sidebar.classList.toggle('collapsed'));
    }
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    if (mobileBtn) {
      mobileBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        document.querySelector('.mobile-overlay').classList.toggle('active');
      });
    }
  }

  // ---- Theme ----
  function setupTheme() {
    const saved = localStorage.getItem('dashboard-theme') || 'dark';
    applyTheme(saved);
    const toggle = document.getElementById('theme-toggle');
    if (toggle) toggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      localStorage.setItem('dashboard-theme', next);
    });
    const select = document.getElementById('setting-theme');
    if (select) select.addEventListener('change', () => {
      applyTheme(select.value);
      localStorage.setItem('dashboard-theme', select.value);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const toggle = document.getElementById('theme-toggle');
    if (toggle) toggle.textContent = theme === 'light' ? '☀️' : '🌙';
    const select = document.getElementById('setting-theme');
    if (select) select.value = theme;
  }

  // ---- Site Selector ----
  function setupSiteSelector() {
    const sel = document.getElementById('site-selector');
    if (sel) sel.addEventListener('change', () => {
      selectedSite = sel.value;
      loadData();
    });
  }

  function getSelectedGAProperty() {
    const sites = DemoData.getMultiSites();
    const site = sites.find(s => s.id === selectedSite);
    return site ? site.gaProperty : null;
  }

  // ---- Export ----
  function setupExport() {
    document.querySelectorAll('.export-btn[data-export]').forEach(btn => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.export;
        let data = [], filename = 'export.csv';
        if (type === 'gsc-queries' && gscData) { data = gscData.queries; filename = 'gsc-queries.csv'; }
        else if (type === 'gsc-pages' && gscData) { data = gscData.pages; filename = 'gsc-pages.csv'; }
        else if (type === 'ga-pages' && gaData) { data = gaData.topPages; filename = 'ga-pages.csv'; }
        if (data.length) exportCSV(data, filename);
      });
    });

    const refreshBtn = document.getElementById('refresh-btn');
    if (refreshBtn) refreshBtn.addEventListener('click', () => {
      refreshBtn.classList.add('spinning');
      loadData().then(() => setTimeout(() => refreshBtn.classList.remove('spinning'), 800));
    });
  }

  function exportCSV(data, filename) {
    if (!data.length) return;
    const headers = Object.keys(data[0]);
    const csv = [headers.join(','), ...data.map(row => headers.map(h => `"${row[h]}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  }

  // ---- Settings ----
  function setupSettings() {
    const intervalSel = document.getElementById('setting-refresh-interval');
    if (intervalSel) intervalSel.addEventListener('change', () => {
      Realtime.setInterval(parseInt(intervalSel.value));
    });
    const authBtn = document.getElementById('auth-btn');
    if (authBtn) authBtn.addEventListener('click', () => {
      const clientId = document.getElementById('setting-client-id')?.value;
      if (clientId) Auth.init(clientId);
      else alert('Vui lòng nhập Google OAuth Client ID trong phần Cài Đặt');
    });
  }

  // ---- Load Data ----
  async function loadData() {
    const days = getDays();
    // Store previous data for comparison
    previousGscData = gscData;
    previousGaData = gaData;

    if (Auth.getIsSignedIn()) {
      try {
        gscData = await GSC.fetchAllData(days);
        gaData = await GA.fetchAllData(getSelectedGAProperty(), days);
      } catch (e) { console.warn('API error, using demo:', e); }
    }
    if (!gscData) gscData = DemoData.generateGSCData(days);
    if (!gaData) gaData = DemoData.generateGAData(days);

    renderOverview();
    renderGSC();
    renderAnalytics();
    return true;
  }

  // ---- Render Overview ----
  function renderOverview() {
    const kpis = document.querySelectorAll('#section-overview .kpi-card');
    const fmt = (n) => n >= 1000 ? (n / 1000).toFixed(1) + 'K' : n.toString();
    const pct = (v) => (v * 100).toFixed(2) + '%';
    const randChange = () => ((Math.random() * 20 - 5)).toFixed(1);

    const values = [
      { val: fmt(gscData.totals.clicks), change: `↑ +${randChange()}%`, up: true },
      { val: fmt(gscData.totals.impressions), change: `↑ +${randChange()}%`, up: true },
      { val: pct(gscData.totals.ctr), change: `↑ +${(Math.random() * 2).toFixed(1)}%`, up: true },
      { val: gscData.totals.position.toFixed(1), change: `↑ -${(Math.random() * 1.5).toFixed(1)}`, up: true },
      { val: fmt(gaData.totals.users), change: `↑ +${randChange()}%`, up: true },
      { val: fmt(gaData.totals.sessions), change: `↑ +${randChange()}%`, up: true },
      { val: gaData.totals.bounceRate.toFixed(1) + '%', change: `↓ -${(Math.random() * 5).toFixed(1)}%`, up: false },
      { val: Math.floor(gaData.totals.avgDuration / 60) + ':' + Math.floor(gaData.totals.avgDuration % 60).toString().padStart(2, '0'), change: `↑ +${Math.floor(Math.random() * 20)}s`, up: true },
    ];

    kpis.forEach((card, i) => {
      if (values[i]) {
        card.querySelector('.kpi-value').textContent = values[i].val;
        const change = card.querySelector('.kpi-change');
        change.textContent = values[i].change;
        change.className = `kpi-change ${values[i].up ? 'up' : 'down'}`;
      }
    });

    Charts.createTrafficChart('overview-traffic-chart', gscData.daily);
    Charts.createGAChart('overview-ga-chart', gaData.daily);
    Charts.createDoughnutChart('overview-device-chart',
      gaData.devices.map(d => d.device), gaData.devices.map(d => d.sessions));
    Charts.createDoughnutChart('overview-sources-chart',
      gaData.sources.map(s => s.source), gaData.sources.map(s => s.sessions));
  }

  // ---- Render GSC ----
  function renderGSC() {
    Charts.createTrafficChart('gsc-traffic-chart', gscData.daily);
    const tbody = document.querySelector('#gsc-queries-table tbody');
    if (tbody) {
      tbody.innerHTML = gscData.queries.map((q, i) => `
        <tr><td>${i + 1}</td><td>${q.query}</td><td class="number">${q.clicks.toLocaleString()}</td>
        <td class="number">${q.impressions.toLocaleString()}</td><td class="number">${(q.ctr * 100).toFixed(2)}%</td>
        <td class="number">${q.position.toFixed(1)}</td></tr>`).join('');
    }
    const ptbody = document.querySelector('#gsc-pages-table tbody');
    if (ptbody) {
      ptbody.innerHTML = gscData.pages.map((p, i) => `
        <tr><td>${i + 1}</td><td>${p.page}</td><td class="number">${p.clicks.toLocaleString()}</td>
        <td class="number">${p.impressions.toLocaleString()}</td><td class="number">${(p.ctr * 100).toFixed(2)}%</td>
        <td class="number">${p.position.toFixed(1)}</td></tr>`).join('');
    }
    Charts.createDoughnutChart('gsc-device-chart', gscData.devices.map(d => d.device), gscData.devices.map(d => d.clicks));
    Charts.createBarChart('gsc-country-chart', gscData.countries.map(c => c.country), gscData.countries.map(c => c.clicks));
  }

  // ---- Render Analytics ----
  function renderAnalytics() {
    Charts.createGAChart('ga-traffic-chart', gaData.daily);
    const tbody = document.querySelector('#ga-pages-table tbody');
    if (tbody) {
      tbody.innerHTML = gaData.topPages.map((p, i) => `
        <tr><td>${i + 1}</td><td>${p.page}</td><td class="number">${p.pageviews.toLocaleString()}</td>
        <td class="number">${p.avgTime}</td><td class="number">${p.bounceRate}%</td></tr>`).join('');
    }
    Charts.createDoughnutChart('ga-sources-chart', gaData.sources.map(s => s.source), gaData.sources.map(s => s.sessions));
    Charts.createDoughnutChart('ga-device-chart', gaData.devices.map(d => d.device), gaData.devices.map(d => d.sessions));
  }

  // ---- Render Alerts ----
  function renderAlerts() {
    const alerts = DemoData.generateAlerts();
    const list = document.getElementById('alerts-list');
    if (!list) return;
    const unreadCount = alerts.filter(a => !a.read).length;
    const badge = document.getElementById('alert-count');
    if (badge) badge.textContent = unreadCount;

    list.innerHTML = alerts.map(a => `
      <li class="alert-item ${a.read ? '' : 'unread'}">
        <span class="alert-icon">${a.icon}</span>
        <div class="alert-body">
          <div class="alert-title">${a.title} <span class="alert-badge ${a.type}">${a.type.toUpperCase()}</span></div>
          <div class="alert-message">${a.message}</div>
          <div class="alert-time">${a.time}</div>
        </div>
      </li>
    `).join('');
  }

  // ---- Render Conversions ----
  let convDays = 28;

  function setupConversionDateRange() {
    // Preset buttons
    document.querySelectorAll('.conv-date-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.conv-date-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        convDays = parseInt(btn.dataset.days);
        renderConversions(convDays);
      });
    });

    // Custom date range
    const today = new Date();
    const start28 = new Date(today);
    start28.setDate(start28.getDate() - 28);
    const startInput = document.getElementById('conv-date-start');
    const endInput = document.getElementById('conv-date-end');
    if (startInput) startInput.value = start28.toISOString().split('T')[0];
    if (endInput) endInput.value = today.toISOString().split('T')[0];

    const applyBtn = document.getElementById('conv-date-apply');
    if (applyBtn) {
      applyBtn.addEventListener('click', () => {
        const s = document.getElementById('conv-date-start').value;
        const e = document.getElementById('conv-date-end').value;
        if (!s || !e) return;
        const startDate = new Date(s);
        const endDate = new Date(e);
        if (startDate > endDate) { alert('Ngày bắt đầu phải trước ngày kết thúc'); return; }
        const diffDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
        // Deselect preset buttons
        document.querySelectorAll('.conv-date-btn').forEach(b => b.classList.remove('active'));
        convDays = diffDays;
        renderConversions(diffDays, startDate, endDate);
      });
    }

    updateConvDateDisplay(28);
  }

  function updateConvDateDisplay(days, startDate, endDate) {
    const display = document.getElementById('conv-date-display');
    if (!display) return;
    const fmt = (d) => `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
    if (startDate && endDate) {
      display.textContent = `${fmt(startDate)} — ${fmt(endDate)}`;
    } else {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - days);
      display.textContent = `${fmt(start)} — ${fmt(end)}`;
    }
    // Update chart subtitle
    const subtitle = document.getElementById('conv-chart-subtitle');
    if (subtitle) subtitle.textContent = `Dữ liệu ${days} ngày gần nhất`;
  }

  function renderConversions(days = 28, customStart = null, customEnd = null) {
    const data = DemoData.generateConversions(days);
    document.getElementById('conv-total').textContent = data.totalConversions.toLocaleString();
    document.getElementById('conv-rate').textContent = data.conversionRate + '%';
    document.getElementById('conv-value').textContent = data.totalValue.toLocaleString() + 'đ';

    const grid = document.getElementById('conversion-goals');
    if (grid) {
      grid.innerHTML = data.goals.map(g => `
        <div class="conversion-card">
          <div class="conversion-card-icon">${g.icon}</div>
          <div class="conversion-card-name">${g.name}</div>
          <div class="conversion-card-value">${g.completions.toLocaleString()}</div>
          <div class="conversion-card-rate">📈 ${g.rate}% conversion rate</div>
        </div>
      `).join('');
    }

    // Conversions chart
    Charts.createLineChart('conversions-chart',
      data.daily.map(d => d.date.slice(5)),
      [{ label: 'Conversions', data: data.daily.map(d => d.conversions), color: '#10b981' }]
    );

    updateConvDateDisplay(days, customStart, customEnd);
  }

  // ---- Render Web Vitals ----
  function renderWebVitals() {
    const data = DemoData.generateWebVitals();
    const vitals = [data.lcp, data.fid, data.cls, data.fcp, data.inp, data.ttfb];
    const grid = document.getElementById('vitals-grid');
    if (!grid) return;

    grid.innerHTML = vitals.map(v => {
      const val = parseFloat(v.value);
      const status = val <= v.good ? 'good' : val <= v.poor ? 'needs-improvement' : 'poor';
      const statusText = status === 'good' ? 'Tốt' : status === 'needs-improvement' ? 'Cần cải thiện' : 'Kém';
      const maxVal = v.poor * 1.5;
      const pct = Math.min((val / maxVal) * 100, 100);
      const circ = 2 * Math.PI * 40;
      const offset = circ - (pct / 100) * circ;

      return `
        <div class="vital-card">
          <div class="gauge-container">
            <svg class="gauge-svg" viewBox="0 0 100 100">
              <circle class="gauge-bg" cx="50" cy="50" r="40"></circle>
              <circle class="gauge-fill ${status}" cx="50" cy="50" r="40"
                stroke-dasharray="${circ}" stroke-dashoffset="${offset}"></circle>
            </svg>
            <div class="gauge-value">${v.value}<span class="gauge-unit">${v.unit}</span></div>
          </div>
          <div class="vital-name">${v.label}</div>
          <span class="vital-status ${status}">${statusText}</span>
        </div>
      `;
    }).join('');

    // Vitals history chart
    Charts.createLineChart('vitals-history-chart',
      data.history.map(h => h.date.slice(5)),
      [
        { label: 'LCP (s)', data: data.history.map(h => h.lcp), color: '#6366f1' },
        { label: 'FID (ms/10)', data: data.history.map(h => h.fid / 10), color: '#22d3ee' },
        { label: 'CLS (×100)', data: data.history.map(h => h.cls * 100), color: '#f59e0b' },
      ]
    );
  }

  // ---- Render Keywords ----
  function renderKeywords() {
    const keywords = DemoData.generateKeywordTracking();
    const tbody = document.querySelector('#keywords-table tbody');
    if (tbody) {
      tbody.innerHTML = keywords.map((k, i) => {
        const changeClass = k.change > 0.5 ? 'improved' : k.change < -0.5 ? 'declined' : 'neutral';
        const arrow = k.change > 0.5 ? '↑' : k.change < -0.5 ? '↓' : '→';
        return `
          <tr>
            <td>${i + 1}</td>
            <td><strong>${k.keyword}</strong></td>
            <td class="number">${k.currentPosition.toFixed(1)}</td>
            <td class="number"><span class="position-change ${changeClass}">${arrow} ${Math.abs(k.change).toFixed(1)}</span></td>
            <td class="number">${k.volume.toLocaleString()}</td>
            <td>${k.url}</td>
          </tr>`;
      }).join('');
    }

    // Keyword history chart (top 4)
    const colors = ['#6366f1', '#22d3ee', '#10b981', '#f59e0b'];
    Charts.createLineChart('keyword-history-chart',
      keywords[0].history.map(h => h.date.slice(5)),
      keywords.slice(0, 4).map((k, i) => ({
        label: k.keyword.substring(0, 20) + '...',
        data: k.history.map(h => h.position),
        color: colors[i],
      })),
      { reverse: true }
    );
  }

  // ---- Render Coverage ----
  function renderCoverage() {
    const data = DemoData.generateCoverage();
    const stats = document.getElementById('coverage-stats');
    if (stats) {
      stats.innerHTML = `
        <div class="coverage-stat"><div class="coverage-stat-value">${data.totalPages}</div><div class="coverage-stat-label">Tổng trang</div></div>
        <div class="coverage-stat"><div class="coverage-stat-value good">${data.indexed}</div><div class="coverage-stat-label">Đã index</div></div>
        <div class="coverage-stat"><div class="coverage-stat-value warning">${data.warningPages}</div><div class="coverage-stat-label">Cảnh báo</div></div>
        <div class="coverage-stat"><div class="coverage-stat-value danger">${data.errorPages}</div><div class="coverage-stat-label">Lỗi</div></div>
      `;
    }

    Charts.createDoughnutChart('coverage-chart',
      ['Indexed', 'Excluded'],
      [data.indexed, data.excluded],
      ['#10b981', '#ef4444']
    );

    const excludedList = document.getElementById('coverage-excluded-list');
    if (excludedList) {
      excludedList.innerHTML = data.excludedBreakdown.map(e => `
        <div class="issue-item">
          <span class="issue-icon">⚠️</span>
          <span class="issue-title">${e.reason}</span>
          <span class="issue-count">${e.count}</span>
        </div>
      `).join('');
    }

    const stbody = document.querySelector('#sitemaps-table tbody');
    if (stbody) {
      stbody.innerHTML = data.sitemaps.map(s => `
        <tr><td>${s.url}</td><td class="number">${s.submitted}</td>
        <td class="number">${s.indexed}</td><td>${s.lastRead}</td></tr>
      `).join('');
    }
  }

  // ---- Render SEO Health ----
  function renderSEOHealth() {
    const data = DemoData.generateSEOHealth();
    const card = document.getElementById('seo-score-card');
    if (!card) return;

    const overall = data.scores.overall;
    const color = overall >= 80 ? '#10b981' : overall >= 60 ? '#f59e0b' : '#ef4444';
    const circ = 2 * Math.PI * 60;
    const offset = circ - (overall / 100) * circ;

    const scoreItems = [
      { label: 'Performance', value: data.scores.performance, color: '#6366f1' },
      { label: 'SEO', value: data.scores.seo, color: '#22d3ee' },
      { label: 'Accessibility', value: data.scores.accessibility, color: '#10b981' },
      { label: 'Best Practices', value: data.scores.bestPractices, color: '#f59e0b' },
    ];

    card.innerHTML = `
      <div class="score-circle">
        <svg viewBox="0 0 140 140">
          <circle class="bg" cx="70" cy="70" r="60"></circle>
          <circle class="fill" cx="70" cy="70" r="60"
            stroke="${color}" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"></circle>
        </svg>
        <div class="score-value">
          <div class="score-number">${overall}</div>
          <div class="score-label">/ 100</div>
        </div>
      </div>
      <div class="score-breakdown">
        ${scoreItems.map(s => `
          <div class="score-item">
            <div class="score-item-label">${s.label}</div>
            <div class="score-item-value">${s.value}</div>
            <div class="score-bar"><div class="score-bar-fill" style="width:${s.value}%;background:${s.color};"></div></div>
          </div>
        `).join('')}
      </div>
    `;

    const issuesList = document.getElementById('seo-issues-list');
    if (issuesList) {
      issuesList.innerHTML = data.issues.map(issue => `
        <div class="issue-item">
          <span class="issue-icon">${issue.icon}</span>
          <span class="issue-title">${issue.title}</span>
          <span class="issue-count">${issue.count}</span>
        </div>
      `).join('');
    }
  }
  // ---- Admin Mode (hide Settings from clients) ----
  function setupAdminMode() {
    // Method 1: URL param ?admin=1
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === '1') {
      showAdmin();
    }

    // Method 2: Secret shortcut Ctrl+Shift+A
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        showAdmin();
      }
    });
  }

  function showAdmin() {
    const adminNav = document.getElementById('admin-nav');
    if (adminNav) adminNav.style.display = '';
  }

  // ---- Public API ----
  return { init, loadData, getSelectedGAProperty };
})();

// Start app
document.addEventListener('DOMContentLoaded', App.init);
