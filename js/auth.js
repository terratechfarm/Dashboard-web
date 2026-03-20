// ========================================
// Auth Module - Google OAuth2 Integration
// ========================================

const Auth = (() => {
  let tokenClient = null;
  let accessToken = null;
  let isSignedIn = false;
  let userInfo = null;

  const SCOPES = [
    'https://www.googleapis.com/auth/webmasters.readonly',
    'https://www.googleapis.com/auth/analytics.readonly',
  ].join(' ');

  // Initialize Google Identity Services
  function init(clientId) {
    if (!clientId || clientId === 'YOUR_CLIENT_ID') {
      console.log('No Client ID provided. Running in demo mode.');
      return;
    }

    try {
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: SCOPES,
        callback: handleTokenResponse,
      });
    } catch (e) {
      console.warn('Google Identity Services not loaded:', e);
    }
  }

  // Handle token response
  function handleTokenResponse(response) {
    if (response.error) {
      console.error('Auth error:', response.error);
      showToast('Lỗi đăng nhập: ' + response.error, 'error');
      return;
    }

    accessToken = response.access_token;
    isSignedIn = true;

    // Fetch user info
    fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { 'Authorization': 'Bearer ' + accessToken }
    })
      .then(r => r.json())
      .then(info => {
        userInfo = info;
        document.dispatchEvent(new CustomEvent('auth:signedIn', { detail: { user: info } }));
        showToast('Đã kết nối Google thành công!', 'success');
      })
      .catch(err => {
        console.error('Failed to get user info:', err);
        document.dispatchEvent(new CustomEvent('auth:signedIn', { detail: {} }));
      });
  }

  // Sign in
  function signIn() {
    if (!tokenClient) {
      showToast('Vui lòng cấu hình Client ID trong Settings', 'error');
      return;
    }
    tokenClient.requestAccessToken();
  }

  // Sign out
  function signOut() {
    if (accessToken) {
      google.accounts.oauth2.revoke(accessToken);
    }
    accessToken = null;
    isSignedIn = false;
    userInfo = null;
    document.dispatchEvent(new CustomEvent('auth:signedOut'));
    showToast('Đã ngắt kết nối Google', 'info');
  }

  // Get access token for API calls
  function getToken() {
    return accessToken;
  }

  // Check if signed in
  function getIsSignedIn() {
    return isSignedIn;
  }

  // Get user info
  function getUserInfo() {
    return userInfo;
  }

  // API fetch helper
  async function apiFetch(url, options = {}) {
    if (!accessToken) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': 'Bearer ' + accessToken,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error?.message || `API Error: ${response.status}`);
    }

    return response.json();
  }

  return {
    init,
    signIn,
    signOut,
    getToken,
    getIsSignedIn,
    getUserInfo,
    apiFetch,
  };
})();

// Toast notification helper
function showToast(message, type = 'info') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type]}</span><span>${message}</span>`;
  document.body.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
