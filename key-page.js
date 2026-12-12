(() => {
  'use strict';
  const keyValue = document.getElementById('key-value');
  const copyButton = document.getElementById('copy-key');
  const copyStatus = document.getElementById('copy-status');
  const typeValue = document.getElementById('key-type');
  const expiryValue = document.getElementById('key-expiry');
  const discord = document.getElementById('discord-link');
  const cfg = window.KOAX_CONFIG || {};
  if (discord && cfg.DISCORD_URL) discord.href = cfg.DISCORD_URL;
  const params = new URLSearchParams(location.search);
  const flow = params.get('flow') || '';
  // Remove the Flow ID from the address bar immediately after reading it.
  history.replaceState({}, document.title, location.pathname);
  function block(message) {
    keyValue.textContent = 'KHÔNG CÓ QUYỀN TRUY CẬP';
    typeValue.textContent = '—';
    expiryValue.textContent = '—';
    copyButton.disabled = true;
    copyStatus.textContent = message;
    copyStatus.classList.add('error');
  }

  // Direct visits and invalid/replayed Flow IDs intentionally show a Rickroll.
  // The key is never rendered unless the server successfully consumes a Flow ID.
  function showRickroll() {
    document.title = 'Nice try · Koax Script';
    const main = document.querySelector('.main-wrap');
    if (!main) return;
    main.innerHTML = `
      <section class="panel key-panel rickroll-panel">
        <div class="center"><span class="eyebrow"><span class="dot"></span> KOAX SECURITY</span></div>
        <h1>Nice try, <span class="green">hacker</span> 😏</h1>
        <p class="intro">Trang nhận key chỉ mở bằng Flow ID hợp lệ do Gate tạo. Thử dùng link trực tiếp hoặc Flow đã sử dụng à? Tặng bạn một món quà.</p>
        <div style="width:100%;aspect-ratio:16/9;overflow:hidden;border:1px solid #285638;border-radius:14px;background:#000;box-shadow:0 12px 38px #0008">
          <iframe
            title="Never Gonna Give You Up"
            src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&playsinline=1&rel=0"
            style="width:100%;height:100%;border:0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen>
          </iframe>
        </div>
        <p class="status">Hãy mở Gate để tạo Flow ID mới và nhận key.</p>
        <a class="primary-btn" href="https://www.youtube.com/watch?v=dQw4w9WgXcQ" target="_blank" rel="noopener noreferrer" style="margin-top:14px;text-decoration:none">Mở video Rick Astley</a>
        <div class="foot">KOAX SCRIPT · BY BINHSITINK</div>
      </section>`;
  }

  async function init() {
    if (!/^[a-f0-9]{32}$/i.test(flow)) { showRickroll(); return; }
    copyButton.disabled = true;
    copyStatus.textContent = 'Đang xác minh...';
    try {
      const result = await window.KOAX_API.validateFlow(flow);
      if (!result) { block('Máy chủ trả về dữ liệu trống. Hãy tải lại Gate để tạo Flow mới.'); return; }
      if (!result.ok) {
        const replayOrInvalid = new Set(['BAD_FLOW', 'FLOW_USED_OR_EXPIRED', 'DEVICE_MISMATCH']);
        if (replayOrInvalid.has(String(result.code || ''))) showRickroll();
        else block(result.message || 'Không thể xác minh key. Hãy quay lại vượt link và thử lại.');
        return;
      }
      if (!result.key || result.keyType !== 'FREE') {
        block('Máy chủ xác minh Flow thành công nhưng không trả về FREE key. Hãy liên hệ Admin; đừng tải lại trang này vì Flow chỉ dùng một lần.');
        return;
      }
      keyValue.textContent = result.key; typeValue.textContent = 'FREE';
      expiryValue.textContent = result.expiresAt ? window.KOAX_API.formatDate(result.expiresAt) : 'Không xác định';
      copyButton.disabled = false; copyStatus.textContent = 'Tạo key thành công';
      copyButton.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(result.key); copyStatus.textContent = 'Đã sao chép key.'; }
        catch (_) { const range=document.createRange(); range.selectNodeContents(keyValue); const sel=window.getSelection(); sel.removeAllRanges(); sel.addRange(range); copyStatus.textContent='Key đã được chọn. Nhấn Ctrl+C để sao chép.'; }
      });
    } catch (error) { block(error.message || 'Không kết nối được máy chủ.'); }
  }
  init();
})();
