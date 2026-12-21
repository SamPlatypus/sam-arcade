// Small status messages over the stage, optionally with one action button.

let timer = 0;

export function toast(message, { action = null, duration = 2200 } = {}) {
  const el = document.getElementById('toast');
  if (!el) return;
  const msg = el.querySelector('.toast-msg');
  const btn = el.querySelector('.toast-action');
  msg.textContent = message;
  if (action) {
    btn.hidden = false;
    btn.textContent = action.label;
    btn.onclick = () => {
      hide();
      action.run();
    };
  } else {
    btn.hidden = true;
    btn.onclick = null;
  }
  // Restart the pop-in animation.
  el.hidden = true;
  void el.offsetWidth;
  el.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(hide, action ? Math.max(duration, 4000) : duration);
}

function hide() {
  const el = document.getElementById('toast');
  if (el) el.hidden = true;
}
