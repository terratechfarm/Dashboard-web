// ========================================
// Realtime Module - Live Monitoring
// ========================================

const Realtime = (() => {
  let intervalId = null;
  let refreshInterval = 30000; // 30 seconds default
  let isRunning = false;
  let lastData = null;

  // Start real-time monitoring
  function start(interval) {
    if (interval) refreshInterval = interval;
    if (isRunning) stop();

    isRunning = true;
    fetchAndUpdate();
    intervalId = setInterval(fetchAndUpdate, refreshInterval);

    updateRefreshIndicator();
    console.log(`Realtime monitoring started (every ${refreshInterval / 1000}s)`);
  }

  // Stop real-time monitoring
  function stop() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    isRunning = false;
    console.log('Realtime monitoring stopped');
  }

  // Set refresh interval
  function setInterval_(ms) {
    refreshInterval = ms;
    if (isRunning) {
      stop();
      start(ms);
    }
  }

  // Fetch and update data
  async function fetchAndUpdate() {
    let data;

    if (Auth.getIsSignedIn()) {
      try {
        const propertyId = App.getSelectedGAProperty();
        if (propertyId) {
          data = await GA.fetchRealtimeData(propertyId);
        }
      } catch (err) {
        console.warn('Realtime API error, falling back to demo:', err);
      }
    }

    // Fallback to demo data
    if (!data) {
      data = DemoData.generateRealtimeData();
    }

    lastData = data;
    renderRealtimeData(data);
    document.dispatchEvent(new CustomEvent('realtime:updated', { detail: data }));
  }

  // Render realtime data to the DOM
  function renderRealtimeData(data) {
    // Active users counter with animation (overview + realtime section)
    ['realtime-active-users', 'realtime-active-users-2'].forEach(id => {
      const el = document.getElementById(id);
      if (el) animateNumber(el, parseInt(el.textContent) || 0, data.activeUsers, 800);
    });

    // Pageviews per minute
    ['realtime-pageviews', 'realtime-pageviews-2'].forEach(id => {
      const el = document.getElementById(id);
      if (el) animateNumber(el, parseInt(el.textContent) || 0, data.pageviewsPerMinute || 0, 600);
    });

    // Events per minute
    ['realtime-events', 'realtime-events-2'].forEach(id => {
      const el = document.getElementById(id);
      if (el) animateNumber(el, parseInt(el.textContent) || 0, data.eventsPerMinute || 0, 600);
    });

    // Active pages list
    const activePagesList = document.getElementById('realtime-active-pages');
    if (activePagesList && data.activePages) {
      activePagesList.innerHTML = data.activePages
        .slice(0, 7)
        .map(p => `
          <li class="active-page-item">
            <span class="active-page-path" title="${p.page}">${p.page}</span>
            <span class="active-page-users">${p.users}</span>
          </li>
        `).join('');
    }

    // Active keywords list
    const keywordsList = document.getElementById('realtime-active-keywords');
    if (keywordsList && data.activeKeywords) {
      keywordsList.innerHTML = data.activeKeywords
        .slice(0, 8)
        .map(k => {
          const sourceColors = {
            google: '#4285f4', bing: '#00809d',
            yahoo: '#720e9e', duckduckgo: '#de5833'
          };
          const color = sourceColors[k.source] || '#6366f1';
          return `
            <li class="active-page-item">
              <span class="active-page-path" title="${k.keyword}">
                <span style="display:inline-block;padding:1px 6px;border-radius:4px;font-size:9px;font-weight:600;background:${color}22;color:${color};margin-right:6px;vertical-align:middle;text-transform:uppercase;">${k.source}</span>
                ${k.keyword}
              </span>
              <span class="active-page-users">${k.users}</span>
            </li>
          `;
        }).join('');
    }

    // Visitor locations list
    const locationsList = document.getElementById('realtime-active-locations');
    if (locationsList && data.topCountries) {
      locationsList.innerHTML = data.topCountries
        .slice(0, 8)
        .map(c => `
          <li class="active-page-item">
            <span class="active-page-path">
              <span style="font-size:18px;margin-right:8px;vertical-align:middle;">${c.flag || '🌐'}</span>
              ${c.country}
            </span>
            <span class="active-page-users">${c.users}</span>
          </li>
        `).join('');
    }

    // Update timestamps
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    ['realtime-last-update', 'realtime-last-update-2'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = timeStr;
    });

    // Update realtime charts if visible
    if (typeof Charts !== 'undefined' && Charts.updateRealtimeChart) {
      Charts.updateRealtimeChart(data);
    }
  }

  // Animate number transition
  function animateNumber(element, from, to, duration) {
    const start = performance.now();
    const diff = to - from;

    function update(currentTime) {
      const elapsed = currentTime - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + diff * eased);
      element.textContent = current.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  // Update refresh indicator
  function updateRefreshIndicator() {
    const el = document.getElementById('refresh-interval-display');
    if (el) {
      el.textContent = `${refreshInterval / 1000}s`;
    }
  }

  // Get current data
  function getLastData() {
    return lastData;
  }

  // Check if running
  function getIsRunning() {
    return isRunning;
  }

  return {
    start,
    stop,
    setInterval: setInterval_,
    getLastData,
    getIsRunning,
    animateNumber,
  };
})();
