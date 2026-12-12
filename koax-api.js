(() => {
  'use strict';

  const DEVICE_STORAGE_KEY = 'koax_device_id_v1';
  const API_URL = String((window.KOAX_CONFIG || {}).API_BASE || '').trim();

  function getDeviceId() {
    let id = localStorage.getItem(DEVICE_STORAGE_KEY);
    if (!id) {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      id = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(DEVICE_STORAGE_KEY, id);
    }
    return id;
  }

  function request(action, values = {}) {
    return new Promise((resolve, reject) => {
      if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(API_URL)) {
        reject(new Error('Chưa cấu hình API_BASE trong koax-config.js.'));
        return;
      }

      const callback = '__koax_jsonp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
      const url = new URL(API_URL);
      url.searchParams.set('action', action);
      url.searchParams.set('hwid', getDeviceId());
      url.searchParams.set('callback', callback);
      url.searchParams.set('_', String(Date.now()));
      Object.entries(values).forEach(([key, value]) => url.searchParams.set(key, String(value)));

      const script = document.createElement('script');
      let finished = false;
      const timeout = window.setTimeout(() => finish(new Error('Máy chủ phản hồi quá lâu.')), 20000);

      function finish(error, data) {
        if (finished) return;
        finished = true;
        window.clearTimeout(timeout);
        delete window[callback];
        script.remove();
        if (error) reject(error);
        else resolve(data);
      }

      window[callback] = data => finish(null, data);
      script.onerror = () => finish(new Error('Không kết nối được Google Apps Script. Kiểm tra URL triển khai và quyền truy cập Anyone.'));
      script.src = url.toString();
      document.head.appendChild(script);
    });
  }

  function formatDate(value) {
    if (!value) return 'Vĩnh viễn';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Không xác định';
    return new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      dateStyle: 'short',
      timeStyle: 'medium',
      hour12: false
    }).format(date);
  }

  window.KOAX_API = Object.freeze({
    getDeviceId,
    createFree: () => request('createFree'),
    preflight: key => request('preflight', { key: String(key || '').trim() }),
    createFlow: (key, flow) => request('createFlow', { key: String(key || '').trim(), flow: String(flow || '').trim() }),
    validateFlow: flow => request('validateFlow', { flow: String(flow || '').trim() }),
    verify: key => request('verify', { key: String(key || '').trim() }),
    formatDate
  });
})();
