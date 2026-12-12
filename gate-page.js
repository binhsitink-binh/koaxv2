(() => {
  'use strict';

  const status = document.getElementById('gate-status');
  const spinner = document.getElementById('spinner');
  const backLink = document.getElementById('back');
  const STORAGE = Object.freeze({
    key: 'koax_pending_key',
    type: 'koax_pending_type',
    expiry: 'koax_pending_expiry',
    created: 'koax_pending_created'
  });

  let running = false;

  function fail(message) {
    if (spinner) spinner.hidden = true;
    if (status) {
      status.textContent = message;
      status.classList.add('error');
    }
    if (backLink) backLink.hidden = false;
  }

  function createFlowId() {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
  }

  function clearPendingSession() {
    Object.values(STORAGE).forEach(key => sessionStorage.removeItem(key));
  }

  function validateReturnSession() {
    const key = sessionStorage.getItem(STORAGE.key) || '';
    const keyType = (sessionStorage.getItem(STORAGE.type) || 'FREE').toUpperCase();

    if (!key || keyType !== 'FREE') {
      return { ok: false, message: 'Không tìm thấy FREE key đang chờ. Hãy bắt đầu lại từ trang chủ KOAX.' };
    }
    return { ok: true, key };
  }

  async function run() {
    if (running) return;
    running = true;

    const session = validateReturnSession();
    if (!session.ok) {
      fail(session.message);
      return;
    }

    try {
      if (status) status.textContent = 'Đã mở Gate. Đang tạo Flow ID và xác minh với máy chủ...';
      const flow = createFlowId();
      const result = await window.KOAX_API.createFlow(session.key, flow);

      if (!result || !result.ok || result.flow !== flow) {
        fail(result && result.message ? result.message : 'Không thể xác minh phiên. Hãy thử lại từ trang chủ.');
        return;
      }

      // Clear the pending key only after the server has created the PENDING
      // one-time Flow. No Link4M/LootLabs completion check is performed.
      clearPendingSession();
      if (status) status.textContent = 'Gate đã tạo Flow thành công. Đang chuyển đến trang nhận key...';

      const target = new URL('script.html', window.location.href);
      target.searchParams.set('flow', flow);
      window.location.replace(target.toString());
    } catch (error) {
      fail(error && error.message ? error.message : 'Không kết nối được máy chủ KOAX.');
    }
  }

  run();
})();
