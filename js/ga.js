// ========================================
// Google Analytics 4 Data API Module
// ========================================

const GA = (() => {
  const API_BASE = 'https://analyticsdata.googleapis.com/v1beta';
  const ADMIN_API = 'https://analyticsadmin.googleapis.com/v1beta';

  // List GA4 properties
  async function listProperties() {
    const response = await Auth.apiFetch(`${ADMIN_API}/accountSummaries`);
    const properties = [];
    if (response.accountSummaries) {
      response.accountSummaries.forEach(account => {
        if (account.propertySummaries) {
          account.propertySummaries.forEach(prop => {
            properties.push({
              id: prop.property,
              name: prop.displayName,
              account: account.displayName,
            });
          });
        }
      });
    }
    return properties;
  }

  // Run report
  async function runReport(propertyId, options = {}) {
    const {
      startDate = getDateString(-28),
      endDate = getDateString(-1),
      metrics = ['activeUsers', 'sessions', 'screenPageViews'],
      dimensions = ['date'],
      limit = 1000,
      orderBys = null,
    } = options;

    const body = {
      dateRanges: [{ startDate, endDate }],
      metrics: metrics.map(m => ({ name: m })),
      dimensions: dimensions.map(d => ({ name: d })),
      limit,
    };

    if (orderBys) {
      body.orderBys = orderBys;
    }

    return Auth.apiFetch(
      `${API_BASE}/${propertyId}:runReport`,
      { method: 'POST', body: JSON.stringify(body) }
    );
  }

  // Run realtime report
  async function runRealtimeReport(propertyId, options = {}) {
    const {
      metrics = ['activeUsers'],
      dimensions = [],
    } = options;

    const body = {
      metrics: metrics.map(m => ({ name: m })),
    };

    if (dimensions.length > 0) {
      body.dimensions = dimensions.map(d => ({ name: d }));
    }

    return Auth.apiFetch(
      `${API_BASE}/${propertyId}:runRealtimeReport`,
      { method: 'POST', body: JSON.stringify(body) }
    );
  }

  // Get daily data
  async function getDailyData(propertyId, startDate, endDate) {
    const response = await runReport(propertyId, {
      startDate, endDate,
      metrics: ['activeUsers', 'sessions', 'screenPageViews', 'bounceRate', 'averageSessionDuration'],
      dimensions: ['date'],
    });
    return formatDailyData(response);
  }

  // Get traffic sources
  async function getTrafficSources(propertyId, startDate, endDate) {
    const response = await runReport(propertyId, {
      startDate, endDate,
      metrics: ['activeUsers', 'sessions'],
      dimensions: ['sessionDefaultChannelGroup'],
      limit: 10,
      orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
    });
    return formatSourceData(response);
  }

  // Get top pages
  async function getTopPages(propertyId, startDate, endDate) {
    const response = await runReport(propertyId, {
      startDate, endDate,
      metrics: ['screenPageViews', 'averageSessionDuration', 'bounceRate'],
      dimensions: ['pagePath'],
      limit: 10,
      orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
    });
    return formatPageData(response);
  }

  // Get device data
  async function getDeviceData(propertyId, startDate, endDate) {
    const response = await runReport(propertyId, {
      startDate, endDate,
      metrics: ['sessions'],
      dimensions: ['deviceCategory'],
    });
    return formatDeviceData(response);
  }

  // Get country data
  async function getCountryData(propertyId, startDate, endDate) {
    const response = await runReport(propertyId, {
      startDate, endDate,
      metrics: ['activeUsers'],
      dimensions: ['country'],
      limit: 10,
      orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }],
    });
    return formatCountryData(response);
  }

  // Fetch all GA data
  async function fetchAllData(propertyId, startDate, endDate) {
    const [daily, sources, topPages, devices, countries] = await Promise.all([
      getDailyData(propertyId, startDate, endDate),
      getTrafficSources(propertyId, startDate, endDate),
      getTopPages(propertyId, startDate, endDate),
      getDeviceData(propertyId, startDate, endDate),
      getCountryData(propertyId, startDate, endDate),
    ]);

    return { daily, sources, topPages, devices, countries, totals: calculateTotals(daily) };
  }

  // Fetch realtime data
  async function fetchRealtimeData(propertyId) {
    const [usersResponse, pagesResponse, countriesResponse, devicesResponse] = await Promise.all([
      runRealtimeReport(propertyId, { metrics: ['activeUsers'] }),
      runRealtimeReport(propertyId, { metrics: ['activeUsers'], dimensions: ['unifiedScreenName'] }),
      runRealtimeReport(propertyId, { metrics: ['activeUsers'], dimensions: ['country'] }),
      runRealtimeReport(propertyId, { metrics: ['activeUsers'], dimensions: ['deviceCategory'] }),
    ]);

    const activeUsers = usersResponse.rows?.[0]?.metricValues?.[0]?.value || 0;
    const activePages = (pagesResponse.rows || []).map(r => ({
      page: r.dimensionValues[0].value,
      users: parseInt(r.metricValues[0].value),
    }));
    const topCountries = (countriesResponse.rows || []).map(r => ({
      country: r.dimensionValues[0].value,
      users: parseInt(r.metricValues[0].value),
    }));

    return { activeUsers: parseInt(activeUsers), activePages, topCountries, timestamp: new Date().toISOString() };
  }

  // Format helpers
  function formatDailyData(response) {
    if (!response.rows) return [];
    return response.rows.map(row => ({
      date: row.dimensionValues[0].value.replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3'),
      users: parseInt(row.metricValues[0].value),
      sessions: parseInt(row.metricValues[1].value),
      pageviews: parseInt(row.metricValues[2].value),
      bounceRate: parseFloat(row.metricValues[3]?.value || 0) * 100,
      avgDuration: parseFloat(row.metricValues[4]?.value || 0),
    })).sort((a, b) => a.date.localeCompare(b.date));
  }

  function formatSourceData(response) {
    if (!response.rows) return [];
    const total = response.rows.reduce((s, r) => s + parseInt(r.metricValues[1].value), 0);
    return response.rows.map(row => ({
      source: row.dimensionValues[0].value,
      users: parseInt(row.metricValues[0].value),
      sessions: parseInt(row.metricValues[1].value),
      percentage: Math.round(parseInt(row.metricValues[1].value) / total * 100),
    }));
  }

  function formatPageData(response) {
    if (!response.rows) return [];
    return response.rows.map(row => ({
      page: row.dimensionValues[0].value,
      pageviews: parseInt(row.metricValues[0].value),
      avgTime: formatDuration(parseFloat(row.metricValues[1]?.value || 0)),
      bounceRate: parseFloat(row.metricValues[2]?.value || 0) * 100,
    }));
  }

  function formatDeviceData(response) {
    if (!response.rows) return [];
    const total = response.rows.reduce((s, r) => s + parseInt(r.metricValues[0].value), 0);
    return response.rows.map(row => ({
      device: row.dimensionValues[0].value,
      sessions: parseInt(row.metricValues[0].value),
      percentage: Math.round(parseInt(row.metricValues[0].value) / total * 100),
    }));
  }

  function formatCountryData(response) {
    if (!response.rows) return [];
    return response.rows.map(row => ({
      country: row.dimensionValues[0].value,
      users: parseInt(row.metricValues[0].value),
    }));
  }

  function calculateTotals(daily) {
    if (!daily.length) return { users: 0, sessions: 0, pageviews: 0, bounceRate: 0, avgDuration: 0 };
    const totals = daily.reduce((acc, d) => ({
      users: acc.users + d.users,
      sessions: acc.sessions + d.sessions,
      pageviews: acc.pageviews + d.pageviews,
      bounceRate: acc.bounceRate + d.bounceRate,
      avgDuration: acc.avgDuration + d.avgDuration,
    }), { users: 0, sessions: 0, pageviews: 0, bounceRate: 0, avgDuration: 0 });
    totals.bounceRate /= daily.length;
    totals.avgDuration /= daily.length;
    return totals;
  }

  function formatDuration(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  function getDateString(daysOffset) {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    return d.toISOString().split('T')[0];
  }

  return {
    listProperties,
    runReport,
    runRealtimeReport,
    fetchAllData,
    fetchRealtimeData,
    getDailyData,
    getTrafficSources,
    getTopPages,
    getDeviceData,
    getCountryData,
  };
})();
