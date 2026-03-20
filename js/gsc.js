// ========================================
// Google Search Console API Module
// ========================================

const GSC = (() => {
  const API_BASE = 'https://www.googleapis.com/webmasters/v3';

  // List all verified sites
  async function listSites() {
    return Auth.apiFetch(`${API_BASE}/sites`);
  }

  // Query search analytics data
  async function queryAnalytics(siteUrl, options = {}) {
    const {
      startDate = getDateString(-28),
      endDate = getDateString(-1),
      dimensions = ['date'],
      rowLimit = 1000,
      type = 'web',
    } = options;

    const body = {
      startDate,
      endDate,
      dimensions,
      rowLimit,
      type,
      dataState: 'final',
    };

    return Auth.apiFetch(
      `${API_BASE}/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
      { method: 'POST', body: JSON.stringify(body) }
    );
  }

  // Get daily data
  async function getDailyData(siteUrl, startDate, endDate) {
    return queryAnalytics(siteUrl, {
      startDate,
      endDate,
      dimensions: ['date'],
    });
  }

  // Get top queries
  async function getTopQueries(siteUrl, startDate, endDate, limit = 15) {
    return queryAnalytics(siteUrl, {
      startDate,
      endDate,
      dimensions: ['query'],
      rowLimit: limit,
    });
  }

  // Get top pages
  async function getTopPages(siteUrl, startDate, endDate, limit = 10) {
    return queryAnalytics(siteUrl, {
      startDate,
      endDate,
      dimensions: ['page'],
      rowLimit: limit,
    });
  }

  // Get country data
  async function getCountryData(siteUrl, startDate, endDate) {
    return queryAnalytics(siteUrl, {
      startDate,
      endDate,
      dimensions: ['country'],
      rowLimit: 10,
    });
  }

  // Get device data
  async function getDeviceData(siteUrl, startDate, endDate) {
    return queryAnalytics(siteUrl, {
      startDate,
      endDate,
      dimensions: ['device'],
    });
  }

  // Fetch all GSC data
  async function fetchAllData(siteUrl, startDate, endDate) {
    const [daily, queries, pages, countries, devices] = await Promise.all([
      getDailyData(siteUrl, startDate, endDate),
      getTopQueries(siteUrl, startDate, endDate),
      getTopPages(siteUrl, startDate, endDate),
      getCountryData(siteUrl, startDate, endDate),
      getDeviceData(siteUrl, startDate, endDate),
    ]);

    return {
      daily: formatDailyData(daily),
      queries: formatDimensionData(queries, 'query'),
      pages: formatDimensionData(pages, 'page'),
      countries: formatDimensionData(countries, 'country'),
      devices: formatDimensionData(devices, 'device'),
      totals: calculateTotals(daily),
    };
  }

  // Format daily response
  function formatDailyData(response) {
    if (!response.rows) return [];
    return response.rows.map(row => ({
      date: row.keys[0],
      clicks: row.clicks,
      impressions: row.impressions,
      ctr: row.ctr,
      position: row.position,
    }));
  }

  // Format dimension data
  function formatDimensionData(response, key) {
    if (!response.rows) return [];
    return response.rows.map(row => ({
      [key]: row.keys[0],
      clicks: row.clicks,
      impressions: row.impressions,
      ctr: row.ctr,
      position: row.position,
    }));
  }

  // Calculate totals
  function calculateTotals(response) {
    if (!response.rows) return { clicks: 0, impressions: 0, ctr: 0, position: 0 };
    const totals = response.rows.reduce((acc, row) => ({
      clicks: acc.clicks + row.clicks,
      impressions: acc.impressions + row.impressions,
    }), { clicks: 0, impressions: 0 });
    totals.ctr = totals.clicks / totals.impressions || 0;
    totals.position = response.rows.reduce((s, r) => s + r.position, 0) / response.rows.length;
    return totals;
  }

  // Helper: get date string N days from today
  function getDateString(daysOffset) {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    return d.toISOString().split('T')[0];
  }

  return {
    listSites,
    queryAnalytics,
    fetchAllData,
    getDailyData,
    getTopQueries,
    getTopPages,
    getCountryData,
    getDeviceData,
  };
})();
