// Modal sheet manager built on <dialog>.
//
// Each open sheet pushes a history entry tagged with its stack depth, so the
// Android back button (and browser back) closes the top sheet instead of
// leaving the app. State is reconciled against history.state rather than
// counted, so rapid open/close sequences can't drift out of sync.

const stack = [];
let pendingBack = false;
let pendingTimer = 0;
const waitingToPush = [];

const depthOf = (state) => (state && state.pixelDrawSheet) || 0;

// A reload while a sheet was open leaves a stale entry behind — reset it.
if (depthOf(history.state)) history.replaceState({ ...history.state, pixelDrawSheet: 0 }, '');

window.addEventListener('popstate', (e) => {
  pendingBack = false;
  clearTimeout(pendingTimer);
  const depth = depthOf(e.state);
  // Close every sheet whose history entry we have just left.
  for (const dlg of stack.slice()) {
    const own = Number(dlg.dataset.depth || 0);
    if (own > depth) {
      dlg.dataset.closingFromPop = '1';
      dlg.close('back');
    }
  }
  flushPushes();
});

function flushPushes() {
  while (!pendingBack && waitingToPush.length) pushEntry(waitingToPush.shift());
}

function pushEntry(dlg) {
  if (!dlg.open) return;
  const depth = depthOf(history.state) + 1;
  dlg.dataset.depth = String(depth);
  history.pushState({ ...(history.state || {}), pixelDrawSheet: depth }, '');
}

export function isAnyDialogOpen() {
  // Check live state: the 'close' event that updates the stack fires a task later.
  return stack.some((d) => d.open);
}

export function setupDialog(dlg) {
  if (dlg.dataset.ready) return;
  dlg.dataset.ready = '1';
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close('backdrop');
  });
  for (const btn of dlg.querySelectorAll('[data-close]')) {
    btn.addEventListener('click', () => dlg.close('dismiss'));
  }
  dlg.addEventListener('close', () => {
    const i = stack.indexOf(dlg);
    if (i !== -1) stack.splice(i, 1);
    const fromPop = dlg.dataset.closingFromPop === '1';
    const own = Number(dlg.dataset.depth || 0);
    delete dlg.dataset.closingFromPop;
    delete dlg.dataset.depth;
    const q = waitingToPush.indexOf(dlg);
    if (q !== -1) waitingToPush.splice(q, 1);
    // Closed from the UI: step back off this sheet's history entry.
    if (!fromPop && own && depthOf(history.state) >= own) {
      pendingBack = true;
      history.back();
      // Safety net in case the browser never delivers the popstate.
      clearTimeout(pendingTimer);
      pendingTimer = setTimeout(() => {
        pendingBack = false;
        flushPushes();
      }, 600);
    }
    dlg.dispatchEvent(new CustomEvent('sheetclose', { detail: dlg.returnValue }));
  });
}

export function openDialog(dlg) {
  setupDialog(dlg);
  if (dlg.open) return;
  dlg.returnValue = '';
  dlg.showModal();
  stack.push(dlg);
  waitingToPush.push(dlg);
  flushPushes();
  // Focus the header button rather than an input, so no keyboard pops up on phones.
  const focusTarget = dlg.querySelector('[autofocus]') || dlg.querySelector('.sheet-head .btn');
  focusTarget?.focus({ preventScroll: true });
}

export function closeDialog(dlg, value = '') {
  if (dlg.open) dlg.close(value);
}

/** Retro-styled confirm. Resolves true/false once the sheet has closed. */
export function confirmDialog({ title, message, confirmLabel = 'OK', danger = true }) {
  const dlg = document.getElementById('dlg-confirm');
  dlg.querySelector('#confirm-title').textContent = title;
  dlg.querySelector('#confirm-msg').textContent = message;
  const ok = dlg.querySelector('#confirm-ok');
  const cancel = dlg.querySelector('#confirm-cancel');
  ok.textContent = confirmLabel;
  ok.className = 'btn ' + (danger ? 'btn-danger' : 'btn-primary');
  return new Promise((resolve) => {
    const onOk = () => closeDialog(dlg, 'ok');
    const onCancel = () => closeDialog(dlg, 'cancel');
    ok.addEventListener('click', onOk);
    cancel.addEventListener('click', onCancel);
    dlg.addEventListener('sheetclose', (e) => {
      ok.removeEventListener('click', onOk);
      cancel.removeEventListener('click', onCancel);
      resolve(e.detail === 'ok');
    }, { once: true });
    openDialog(dlg);
    ok.focus({ preventScroll: true });
  });
}
