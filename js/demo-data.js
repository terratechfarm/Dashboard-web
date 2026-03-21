// ========================================
// Demo Data - Mock data for GSC & GA
// ========================================

const DemoData = (() => {
  function generateDates(days) {
    const dates = [];
    const today = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  }

  function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // ---- GSC Data ----
  function generateGSCData(days = 28) {
    const dates = generateDates(days);
    const baseClicks = 450;
    const baseImpressions = 12000;

    const daily = dates.map((date, i) => {
      const trend = 1 + (i / days) * 0.15;
      const dayOfWeek = new Date(date).getDay();
      const weekendFactor = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.65 : 1;
      const clicks = Math.round(baseClicks * trend * weekendFactor * (0.85 + Math.random() * 0.3));
      const impressions = Math.round(baseImpressions * trend * weekendFactor * (0.85 + Math.random() * 0.3));
      const ctr = clicks / impressions;
      const position = 8.5 - (i / days) * 1.5 + (Math.random() - 0.5) * 2;
      return { date, clicks, impressions, ctr, position: Math.max(1, position) };
    });

    const queries = [
      { query: 'web dashboard tutorial', clicks: 1250, impressions: 28500, ctr: 0.0439, position: 3.2 },
      { query: 'google analytics dashboard', clicks: 980, impressions: 35200, ctr: 0.0278, position: 5.1 },
      { query: 'search console api', clicks: 870, impressions: 19800, ctr: 0.0439, position: 4.3 },
      { query: 'seo monitoring tool', clicks: 720, impressions: 22100, ctr: 0.0326, position: 6.8 },
      { query: 'website analytics free', clicks: 650, impressions: 31400, ctr: 0.0207, position: 8.2 },
      { query: 'real-time website monitoring', clicks: 580, impressions: 15600, ctr: 0.0372, position: 4.7 },
      { query: 'google search performance', clicks: 520, impressions: 18900, ctr: 0.0275, position: 7.1 },
      { query: 'keyword ranking tracker', clicks: 480, impressions: 14200, ctr: 0.0338, position: 5.9 },
      { query: 'organic traffic analysis', clicks: 410, impressions: 12800, ctr: 0.0320, position: 6.4 },
      { query: 'website performance dashboard', clicks: 380, impressions: 11500, ctr: 0.0330, position: 5.5 },
      { query: 'search engine optimization tool', clicks: 350, impressions: 16700, ctr: 0.0210, position: 9.1 },
      { query: 'web traffic monitor', clicks: 320, impressions: 9800, ctr: 0.0327, position: 7.3 },
      { query: 'sitemap generator', clicks: 290, impressions: 8500, ctr: 0.0341, position: 4.8 },
      { query: 'page speed insights', clicks: 270, impressions: 13200, ctr: 0.0205, position: 8.6 },
      { query: 'mobile usability report', clicks: 240, impressions: 7600, ctr: 0.0316, position: 6.2 },
    ];

    const pages = [
      { page: '/blog/web-dashboard-guide', clicks: 2100, impressions: 45000, ctr: 0.0467, position: 3.1 },
      { page: '/tools/seo-analyzer', clicks: 1800, impressions: 38000, ctr: 0.0474, position: 4.2 },
      { page: '/docs/api-reference', clicks: 1500, impressions: 28000, ctr: 0.0536, position: 2.8 },
      { page: '/blog/analytics-tips', clicks: 1200, impressions: 32000, ctr: 0.0375, position: 5.5 },
      { page: '/', clicks: 1100, impressions: 52000, ctr: 0.0212, position: 7.3 },
      { page: '/pricing', clicks: 900, impressions: 18000, ctr: 0.0500, position: 3.9 },
      { page: '/features', clicks: 750, impressions: 21000, ctr: 0.0357, position: 6.1 },
      { page: '/blog/keyword-research', clicks: 680, impressions: 15000, ctr: 0.0453, position: 4.7 },
      { page: '/about', clicks: 420, impressions: 12000, ctr: 0.0350, position: 8.2 },
      { page: '/contact', clicks: 350, impressions: 9500, ctr: 0.0368, position: 5.8 },
    ];

    const countries = [
      { country: 'Việt Nam', code: 'VN', clicks: 4200, impressions: 85000 },
      { country: 'United States', code: 'US', clicks: 2800, impressions: 62000 },
      { country: 'Japan', code: 'JP', clicks: 1500, impressions: 35000 },
      { country: 'Germany', code: 'DE', clicks: 1200, impressions: 28000 },
      { country: 'United Kingdom', code: 'GB', clicks: 980, impressions: 24000 },
      { country: 'France', code: 'FR', clicks: 750, impressions: 19000 },
      { country: 'South Korea', code: 'KR', clicks: 620, impressions: 16000 },
      { country: 'India', code: 'IN', clicks: 580, impressions: 22000 },
    ];

    const devices = [
      { device: 'MOBILE', clicks: 6800, impressions: 145000, percentage: 52 },
      { device: 'DESKTOP', clicks: 5200, impressions: 98000, percentage: 38 },
      { device: 'TABLET', clicks: 1400, impressions: 28000, percentage: 10 },
    ];

    const totals = daily.reduce((acc, d) => ({
      clicks: acc.clicks + d.clicks, impressions: acc.impressions + d.impressions,
    }), { clicks: 0, impressions: 0 });
    totals.ctr = totals.clicks / totals.impressions;
    totals.position = daily.reduce((s, d) => s + d.position, 0) / daily.length;

    return { daily, queries, pages, countries, devices, totals };
  }

  // ---- GA Data ----
  function generateGAData(days = 28) {
    const dates = generateDates(days);
    const baseUsers = 380;
    const baseSessions = 520;

    const daily = dates.map((date, i) => {
      const trend = 1 + (i / days) * 0.12;
      const dayOfWeek = new Date(date).getDay();
      const weekendFactor = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.6 : 1;
      const users = Math.round(baseUsers * trend * weekendFactor * (0.8 + Math.random() * 0.4));
      const sessions = Math.round(baseSessions * trend * weekendFactor * (0.8 + Math.random() * 0.4));
      const pageviews = Math.round(sessions * (1.5 + Math.random() * 1.5));
      const bounceRate = 35 + Math.random() * 25;
      const avgDuration = 60 + Math.random() * 180;
      return { date, users, sessions, pageviews, bounceRate, avgDuration };
    });

    const sources = [
      { source: 'google / organic', users: 4200, sessions: 5800, percentage: 42 },
      { source: 'direct / (none)', users: 2100, sessions: 2800, percentage: 21 },
      { source: 'facebook / social', users: 1500, sessions: 1900, percentage: 15 },
      { source: 'referral / blog', users: 900, sessions: 1200, percentage: 9 },
      { source: 'google / cpc', users: 750, sessions: 980, percentage: 7 },
      { source: 'email / newsletter', users: 600, sessions: 780, percentage: 6 },
    ];

    const topPages = [
      { page: '/blog/web-dashboard-guide', pageviews: 8500, avgTime: '3:24', bounceRate: 28.5 },
      { page: '/tools/seo-analyzer', pageviews: 6200, avgTime: '4:12', bounceRate: 22.1 },
      { page: '/', pageviews: 5800, avgTime: '1:45', bounceRate: 42.3 },
      { page: '/docs/api-reference', pageviews: 4100, avgTime: '5:33', bounceRate: 18.7 },
      { page: '/blog/analytics-tips', pageviews: 3500, avgTime: '3:58', bounceRate: 31.2 },
      { page: '/pricing', pageviews: 2900, avgTime: '2:15', bounceRate: 35.8 },
      { page: '/features', pageviews: 2400, avgTime: '2:42', bounceRate: 38.5 },
      { page: '/contact', pageviews: 1800, avgTime: '1:22', bounceRate: 52.1 },
    ];

    const devices = [
      { device: 'Mobile', sessions: 5600, percentage: 54 },
      { device: 'Desktop', sessions: 3900, percentage: 38 },
      { device: 'Tablet', sessions: 850, percentage: 8 },
    ];

    const countries = [
      { country: 'Việt Nam', code: 'VN', users: 3800 },
      { country: 'United States', code: 'US', users: 2200 },
      { country: 'Japan', code: 'JP', users: 1100 },
      { country: 'Germany', code: 'DE', users: 850 },
      { country: 'United Kingdom', code: 'GB', users: 720 },
      { country: 'France', code: 'FR', users: 580 },
    ];

    const totals = daily.reduce((acc, d) => ({
      users: acc.users + d.users, sessions: acc.sessions + d.sessions,
      pageviews: acc.pageviews + d.pageviews, bounceRate: acc.bounceRate + d.bounceRate,
      avgDuration: acc.avgDuration + d.avgDuration,
    }), { users: 0, sessions: 0, pageviews: 0, bounceRate: 0, avgDuration: 0 });
    totals.bounceRate /= daily.length;
    totals.avgDuration /= daily.length;

    return { daily, sources, topPages, devices, countries, totals };
  }

  // ---- Realtime Data ----
  function generateRealtimeData() {
    const activeUsers = rand(15, 85);
    const pageviewsPerMinute = rand(5, 30);
    const eventsPerMinute = rand(10, 50);

    const activePages = [
      { page: '/blog/web-dashboard-guide', users: rand(3, 15) },
      { page: '/', users: rand(2, 12) },
      { page: '/tools/seo-analyzer', users: rand(2, 10) },
      { page: '/docs/api-reference', users: rand(1, 8) },
      { page: '/pricing', users: rand(1, 6) },
      { page: '/blog/analytics-tips', users: rand(1, 5) },
      { page: '/features', users: rand(0, 4) },
    ].filter(p => p.users > 0).sort((a, b) => b.users - a.users);

    const deviceBreakdown = { mobile: rand(40, 65), desktop: rand(25, 45), tablet: rand(3, 15) };
    const total = deviceBreakdown.mobile + deviceBreakdown.desktop + deviceBreakdown.tablet;
    deviceBreakdown.mobile = Math.round(deviceBreakdown.mobile / total * 100);
    deviceBreakdown.desktop = Math.round(deviceBreakdown.desktop / total * 100);
    deviceBreakdown.tablet = 100 - deviceBreakdown.mobile - deviceBreakdown.desktop;

    const topCountries = [
      { country: 'Việt Nam', code: 'VN', flag: '🇻🇳', users: rand(5, 25) },
      { country: 'United States', code: 'US', flag: '🇺🇸', users: rand(3, 15) },
      { country: 'Japan', code: 'JP', flag: '🇯🇵', users: rand(1, 8) },
      { country: 'Germany', code: 'DE', flag: '🇩🇪', users: rand(0, 5) },
      { country: 'South Korea', code: 'KR', flag: '🇰🇷', users: rand(0, 4) },
      { country: 'France', code: 'FR', flag: '🇫🇷', users: rand(0, 3) },
      { country: 'India', code: 'IN', flag: '🇮🇳', users: rand(0, 3) },
      { country: 'United Kingdom', code: 'GB', flag: '🇬🇧', users: rand(0, 3) },
    ].filter(c => c.users > 0).sort((a, b) => b.users - a.users);

    const allKeywords = [
      'web dashboard tutorial', 'google analytics dashboard', 'search console api',
      'seo monitoring tool', 'website analytics free', 'real-time website monitoring',
      'google search performance', 'keyword ranking tracker', 'organic traffic analysis',
      'website performance dashboard', 'web traffic monitor', 'sitemap generator',
      'page speed insights', 'mobile usability report', 'seo audit tool',
      'backlink checker', 'google ranking check', 'website speed test',
    ];
    const shuffled = allKeywords.sort(() => 0.5 - Math.random());
    const activeKeywords = shuffled.slice(0, rand(4, 8)).map(keyword => ({
      keyword, users: rand(1, 10),
      source: ['google', 'bing', 'yahoo', 'duckduckgo'][rand(0, 3)],
    })).sort((a, b) => b.users - a.users);

    return { activeUsers, pageviewsPerMinute, eventsPerMinute, activePages, deviceBreakdown, topCountries, activeKeywords, timestamp: new Date().toISOString() };
  }

  // ---- Core Web Vitals ----
  function generateWebVitals(days = 28) {
    return {
      lcp: { value: (1.5 + Math.random() * 2.5).toFixed(1), unit: 's', good: 2.5, poor: 4.0, label: 'Largest Contentful Paint' },
      fid: { value: Math.round(50 + Math.random() * 200), unit: 'ms', good: 100, poor: 300, label: 'First Input Delay' },
      cls: { value: (Math.random() * 0.3).toFixed(3), unit: '', good: 0.1, poor: 0.25, label: 'Cumulative Layout Shift' },
      fcp: { value: (0.8 + Math.random() * 2).toFixed(1), unit: 's', good: 1.8, poor: 3.0, label: 'First Contentful Paint' },
      inp: { value: Math.round(80 + Math.random() * 300), unit: 'ms', good: 200, poor: 500, label: 'Interaction to Next Paint' },
      ttfb: { value: Math.round(100 + Math.random() * 600), unit: 'ms', good: 200, poor: 600, label: 'Time to First Byte' },
      history: generateDates(days).map((date, i) => ({
        date,
        lcp: (2.0 + Math.random() * 1.5 - i * 0.02).toFixed(1),
        fid: Math.round(100 + Math.random() * 100 - i * 1.5),
        cls: (0.05 + Math.random() * 0.15).toFixed(3),
      })),
    };
  }

  // ---- Conversions / Goals ----
  function generateConversions(days = 28) {
    const scale = days / 28;
    return {
      goals: [
        { name: 'Đăng ký tài khoản', completions: Math.round(rand(120, 350) * scale), rate: (2 + Math.random() * 5).toFixed(1), value: Math.round(rand(5000, 15000) * scale), icon: '👤' },
        { name: 'Đăng ký Newsletter', completions: Math.round(rand(200, 600) * scale), rate: (3 + Math.random() * 6).toFixed(1), value: Math.round(rand(2000, 8000) * scale), icon: '📧' },
        { name: 'Tải tài liệu', completions: Math.round(rand(80, 250) * scale), rate: (1 + Math.random() * 4).toFixed(1), value: Math.round(rand(3000, 10000) * scale), icon: '📥' },
        { name: 'Liên hệ tư vấn', completions: Math.round(rand(30, 100) * scale), rate: (0.5 + Math.random() * 2).toFixed(1), value: Math.round(rand(10000, 50000) * scale), icon: '📞' },
        { name: 'Mua hàng', completions: Math.round(rand(15, 80) * scale), rate: (0.3 + Math.random() * 1.5).toFixed(1), value: Math.round(rand(50000, 200000) * scale), icon: '🛒' },
      ],
      totalConversions: Math.round(rand(500, 1500) * scale),
      totalValue: Math.round(rand(100000, 500000) * scale),
      conversionRate: (2 + Math.random() * 4).toFixed(1),
      daily: generateDates(days).map(date => ({
        date, conversions: rand(15, 60),
      })),
    };
  }

  // ---- Indexed Pages / Coverage ----
  function generateCoverage(days = 28) {
    const scale = days / 28;
    const totalPages = Math.round(rand(800, 2500) * (0.8 + scale * 0.2));
    const indexed = Math.round(totalPages * (0.7 + Math.random() * 0.25));
    const excluded = totalPages - indexed;
    return {
      totalPages, indexed, excluded,
      validPages: indexed,
      warningPages: rand(5, 30),
      errorPages: rand(2, 15),
      excludedBreakdown: [
        { reason: 'Crawled - not indexed', count: rand(30, 120) },
        { reason: 'Blocked by robots.txt', count: rand(10, 50) },
        { reason: 'Redirect', count: rand(20, 80) },
        { reason: 'Duplicate without canonical', count: rand(5, 30) },
        { reason: 'Not found (404)', count: rand(3, 20) },
        { reason: 'Soft 404', count: rand(2, 10) },
      ],
      sitemaps: [
        { url: '/sitemap.xml', submitted: rand(200, 800), indexed: rand(150, 700), lastRead: '2 ngày trước' },
        { url: '/sitemap-posts.xml', submitted: rand(100, 400), indexed: rand(80, 350), lastRead: '2 ngày trước' },
        { url: '/sitemap-pages.xml', submitted: rand(20, 60), indexed: rand(18, 55), lastRead: '3 ngày trước' },
      ],
    };
  }

  // ---- Keyword Tracking ----
  function generateKeywordTracking(days = 28) {
    const keywords = [
      'web dashboard tutorial', 'google analytics dashboard', 'search console api',
      'seo monitoring tool', 'website analytics free', 'real-time website monitoring',
      'keyword ranking tracker', 'organic traffic analysis',
    ];
    return keywords.map(keyword => {
      const currentPos = (2 + Math.random() * 15).toFixed(1);
      const prevPos = (parseFloat(currentPos) + (Math.random() - 0.4) * 5).toFixed(1);
      return {
        keyword,
        currentPosition: parseFloat(currentPos),
        previousPosition: parseFloat(prevPos),
        change: parseFloat(prevPos) - parseFloat(currentPos),
        volume: rand(500, 15000),
        url: ['/blog/web-dashboard-guide', '/tools/seo-analyzer', '/docs/api-reference', '/', '/features'][rand(0, 4)],
        history: generateDates(days).map((date, i) => ({
          date,
          position: Math.max(1, parseFloat(currentPos) + (Math.random() - 0.5) * 4 + (days - i) * 0.1),
        })),
      };
    });
  }

  // ---- SEO Health Score ----
  function generateSEOHealth() {
    const scores = {
      overall: rand(65, 95),
      performance: rand(60, 98),
      seo: rand(70, 100),
      accessibility: rand(65, 95),
      bestPractices: rand(70, 100),
    };
    const issues = [
      { severity: 'critical', title: 'Thiếu meta description', count: rand(2, 8), icon: '🔴' },
      { severity: 'critical', title: 'Broken links (404)', count: rand(1, 5), icon: '🔴' },
      { severity: 'warning', title: 'Hình ảnh thiếu alt text', count: rand(5, 20), icon: '🟡' },
      { severity: 'warning', title: 'Title tag quá dài (>60 ký tự)', count: rand(3, 12), icon: '🟡' },
      { severity: 'warning', title: 'Trang load chậm (>3s)', count: rand(2, 8), icon: '🟡' },
      { severity: 'info', title: 'Không có Schema markup', count: rand(10, 30), icon: '🔵' },
      { severity: 'info', title: 'Không có Open Graph tags', count: rand(5, 15), icon: '🔵' },
      { severity: 'info', title: 'Canonical URL chưa tối ưu', count: rand(2, 10), icon: '🔵' },
    ];
    return { scores, issues, lastScan: 'Hôm nay, 08:30' };
  }

  // ---- Smart Alerts ----
  function generateAlerts() {
    const now = new Date();
    return [
      { type: 'danger', title: 'Traffic giảm 25% so với tuần trước', message: 'Trang /blog/web-dashboard-guide giảm đáng kể. Kiểm tra ngay.', time: '15 phút trước', icon: '📉', read: false },
      { type: 'warning', title: 'Position từ khoá "seo tool" tụt 5 bậc', message: 'Từ vị trí 3.2 xuống 8.1 trong 7 ngày qua', time: '1 giờ trước', icon: '📍', read: false },
      { type: 'success', title: 'Core Web Vitals đạt chuẩn', message: 'LCP, FID, CLS đều trong ngưỡng tốt. Tuyệt vời!', time: '3 giờ trước', icon: '✅', read: true },
      { type: 'warning', title: 'Bounce Rate tăng 8% trên mobile', message: 'Người dùng mobile thoát cao hơn bình thường', time: '5 giờ trước', icon: '📱', read: true },
      { type: 'info', title: '12 trang mới được index', message: 'Google đã index thêm 12 trang trong 24h qua', time: '8 giờ trước', icon: '🔍', read: true },
      { type: 'success', title: 'Conversion rate tăng 15%', message: 'Mục tiêu "Đăng ký" tăng từ 3.2% lên 3.7%', time: '1 ngày trước', icon: '🎯', read: true },
      { type: 'danger', title: '3 trang bị lỗi 404', message: '/old-page, /removed-post, /expired-offer', time: '2 ngày trước', icon: '❌', read: true },
    ];
  }

  // ---- Multi-site Data ----
  function getMultiSites() {
    return [
      { id: 'site1', name: 'example.com', url: 'https://www.example.com', icon: '🌐', gscProperty: 'sc-domain:example.com', gaProperty: 'properties/123456' },
      { id: 'site2', name: 'blog.example.com', url: 'https://blog.example.com', icon: '📝', gscProperty: 'sc-domain:blog.example.com', gaProperty: 'properties/789012' },
      { id: 'site3', name: 'shop.example.com', url: 'https://shop.example.com', icon: '🛍️', gscProperty: 'sc-domain:shop.example.com', gaProperty: 'properties/345678' },
    ];
  }

  return {
    generateGSCData, generateGAData, generateRealtimeData, generateDates,
    generateWebVitals, generateConversions, generateCoverage,
    generateKeywordTracking, generateSEOHealth, generateAlerts, getMultiSites,
  };
})();
