(() => {
  'use strict';

  const button = document.getElementById('create-key');
  const status = document.getElementById('create-status');
  const discord = document.getElementById('discord-link');
  const cfg = window.KOAX_CONFIG || {};
  const STORAGE = Object.freeze({
    key: 'koax_pending_key',
    type: 'koax_pending_type',
    expiry: 'koax_pending_expiry',
    created: 'koax_pending_created'
  });

  if (!button || !status) return;
  if (discord && cfg.DISCORD_URL) discord.href = cfg.DISCORD_URL;

  function setStatus(message, isError = false) {
    status.textContent = message;
    status.className = isError ? 'status error' : 'status';
  }



  function getBypassUrl() {
    const raw = String(cfg.BYPASS_URL || '').trim();
    // Empty or untouched placeholder means bypass is disabled: go straight to Gate.
    if (!raw || /PASTE_|YOUR_.*LINK|PLACEHOLDER/i.test(raw)) return null;

    let url;
    try { url = new URL(raw); }
    catch (_) { throw new Error('BYPASS_URL không hợp lệ. Hãy kiểm tra lại link vượt.'); }

    if (url.protocol !== 'https:') {
      throw new Error('Link vượt phải sử dụng HTTPS.');
    }
    if (url.origin === window.location.origin) {
      throw new Error('BYPASS_URL phải là link ngoài website KOAX, không phải gate.html.');
    }
    return url.toString();
  }

  button.addEventListener('click', async () => {
    let bypassUrl;
    try {
      // Validate configuration before creating a key, so a missing link does not
      // leave users with a newly issued key and no way to continue the flow.
      bypassUrl = getBypassUrl();
    } catch (error) {
      setStatus(error.message, true);
      return;
    }

    button.disabled = true;
    button.textContent = 'ĐANG TẠO KEY...';
    setStatus('Đang kết nối máy chủ KOAX...');

    try {
      const data = await window.KOAX_API.createFree();
      if (!data || !data.ok || !data.key) {
        setStatus(data && data.message ? data.message : 'Không thể tạo key. Hãy thử lại.', true);
        return;
      }

      // Keep the pending FREE key in this tab. When the user opens gate.html,
      // Gate can create a one-time server Flow. No offer-completion check is made.
      sessionStorage.setItem(STORAGE.key, data.key);
      sessionStorage.setItem(STORAGE.type, data.keyType || 'FREE');
      sessionStorage.setItem(STORAGE.expiry, data.expiresAt || '');
      sessionStorage.setItem(STORAGE.created, data.createdAt || '');

      const destination = bypassUrl || new URL('gate.html', window.location.href).toString();
      setStatus(
        bypassUrl
          ? (data.code === 'EXISTING'
              ? 'Đã tìm thấy FREE key còn hạn. Đang chuyển đến link vượt...'
              : 'Tạo key thành công. Đang chuyển đến link vượt...')
          : (data.code === 'EXISTING'
              ? 'Đã tìm thấy FREE key còn hạn. Đang chuyển thẳng đến Gate...'
              : 'Tạo key thành công. Đang chuyển thẳng đến Gate...')
      );

      // Keep the same tab so sessionStorage survives either the optional
      // external short-link redirect or the direct Gate navigation.
      window.location.assign(destination);
    } catch (error) {
      setStatus(error && error.message ? error.message : 'Có lỗi kết nối.', true);
    } finally {
      button.disabled = false;
      button.innerHTML = '<span>✦</span> TẠO FREE KEY';
    }
  });
})();
