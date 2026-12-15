import { t } from '../i18n';
import { googleServices } from './googleServices';
import { normalizeGoogleApps, type GoogleAppSetting } from './googleAppsConfig';

function createServiceLink(service: (typeof googleServices)[number]) {
  const link = document.createElement('a');
  link.href = service.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', t("{0}（另開分頁）", [service.label]));
  link.title = service.label;
  link.dataset.service = service.id;
  const icon = document.createElement('img');
  icon.src = service.icon;
  icon.alt = '';
  icon.width = icon.height = 36;
  const label = document.createElement('span');
  label.textContent = service.label;
  link.append(icon, label);
  return link;
}

export function initializeGoogleAppsLauncher() {
  const container = document.querySelector<HTMLElement>('.google-apps')!;
  const toggle = document.getElementById('google-apps-toggle') as HTMLButtonElement;
  const panel = document.getElementById('google-apps-panel')!;
  const grid = panel.querySelector('.google-apps-grid')!;
  const quickLinks = document.createElement('nav');
  quickLinks.className = 'google-quick-links';
  quickLinks.setAttribute('aria-label', t("Google 快速捷徑"));
  container.before(quickLinks);

  const serviceById = new Map<string, (typeof googleServices)[number]>(googleServices.map(service => [service.id, service]));

  function setOpen(open: boolean) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }

  function render(apps: readonly GoogleAppSetting[], visible: boolean) {
    const normalized = normalizeGoogleApps(apps);
    const enabled = normalized
      .filter(item => item.enabled)
      .map(item => serviceById.get(item.id)!)
      .filter(Boolean);

    container.hidden = !visible;
    if (!visible) setOpen(false);

    grid.replaceChildren();
    if (enabled.length) {
      for (const service of enabled) grid.append(createServiceLink(service));
    } else {
      const empty = document.createElement('p');
      empty.className = 'google-apps-empty';
      empty.textContent = t("目前沒有已啟用的 Google 應用程式，可在設定中開啟。");
      grid.append(empty);
    }

    quickLinks.replaceChildren();
    for (const service of enabled.slice(0, 3)) {
      const link = createServiceLink(service);
      link.title = link.getAttribute('aria-label')!;
      link.querySelector('span')?.remove();
      quickLinks.append(link);
    }
    quickLinks.hidden = !visible || enabled.length === 0;
  }

  toggle.addEventListener('click', () => setOpen(panel.hidden !== false));
  document.addEventListener('pointerdown', event => {
    if (!container.contains(event.target as Node)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      setOpen(false); toggle.focus(); event.preventDefault();
    }
  });
  container.addEventListener('focusout', event => {
    if (!container.contains(event.relatedTarget as Node | null)) setOpen(false);
  });
  panel.addEventListener('click', event => {
    if ((event.target as Element).closest('a')) { setOpen(false); toggle.focus(); }
  });

  render(normalizeGoogleApps(undefined), true);
  return { render };
}

export function initializeGoogleAppsSettings(save: (apps: GoogleAppSetting[]) => Promise<boolean>) {
  const summary = document.getElementById('google-apps-settings-summary')!;
  const fieldset = document.getElementById('google-apps-settings-fieldset') as HTMLFieldSetElement;
  const list = document.getElementById('google-apps-settings-list')!;
  const emptyNote = document.getElementById('google-apps-settings-empty')!;
  const filterInput = document.getElementById('google-apps-filter') as HTMLInputElement;
  const enableAllButton = document.getElementById('google-apps-enable-all') as HTMLButtonElement;
  const disableAllButton = document.getElementById('google-apps-disable-all') as HTMLButtonElement;
  const resetButton = document.getElementById('google-apps-reset') as HTMLButtonElement;
  const statusNote = document.getElementById('google-apps-settings-status')!;

  const serviceById = new Map<string, (typeof googleServices)[number]>(googleServices.map(service => [service.id, service]));
  const defaults = normalizeGoogleApps(undefined);
  let current = defaults;
  let draggingId: string | null = null;

  async function commit(next: GoogleAppSetting[], focusId?: string, successMessage = '') {
    statusNote.textContent = '';
    const ok = await save(next);
    statusNote.textContent = ok ? successMessage : t("設定無法儲存，請稍後重試。");
    if (focusId) {
      const target = document.getElementById(focusId) as HTMLElement | null;
      if (target && !(target as HTMLButtonElement).disabled) target.focus();
    }
  }

  function reorder(fromId: string, toId: string) {
    const next = current.map(item => ({ ...item }));
    const fromIndex = next.findIndex(item => item.id === fromId);
    const toIndex = next.findIndex(item => item.id === toId);
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    void commit(next, `google-app-${fromId}`);
  }

  function renderList() {
    const query = filterInput.value.trim().toLowerCase();
    const filtering = query.length > 0;
    const quickIds = new Set(current.filter(item => item.enabled).slice(0, 3).map(item => item.id));
    list.replaceChildren();
    let visibleCount = 0;

    current.forEach((app, index) => {
      const service = serviceById.get(app.id);
      if (!service) return;
      if (filtering && !service.label.toLowerCase().includes(query) && !service.id.toLowerCase().includes(query)) return;
      visibleCount++;

      const row = document.createElement('li');
      row.dataset.service = app.id;
      row.dataset.enabled = String(app.enabled);
      row.dataset.order = String(index + 1);
      if (quickIds.has(app.id)) row.dataset.quick = 'true';
      row.draggable = !filtering;

      const orderBadge = document.createElement('span');
      orderBadge.className = 'order-index';
      orderBadge.setAttribute('aria-hidden', 'true');
      orderBadge.textContent = String(index + 1);
      row.append(orderBadge);

      const label = document.createElement('label');
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.id = `google-app-${app.id}`;
      check.checked = app.enabled;
      check.addEventListener('change', () => {
        const next = current.map(item => item.id === app.id ? { ...item, enabled: check.checked } : { ...item });
        void commit(next, check.id);
      });

      const icon = document.createElement('img');
      icon.src = service.icon;
      icon.alt = '';
      icon.width = icon.height = 20;

      const nameSpan = document.createElement('span');
      nameSpan.className = 'google-app-label';
      nameSpan.textContent = service.label;

      label.append(check, icon, nameSpan);
      row.append(label);

      const actions = document.createElement('span');
      actions.className = 'source-move';
      for (const [delta, symbol, actionLabel] of [[-1, '↑', t("上移")], [1, '↓', t("下移")]] as const) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = symbol;
        button.id = `google-app-${app.id}-${delta}`;
        button.setAttribute('aria-label', `${actionLabel} ${service.label}`.trim());
        button.disabled = filtering || index + delta < 0 || index + delta >= current.length;
        button.addEventListener('click', async () => {
          const next = current.map(item => ({ ...item }));
          [next[index], next[index + delta]] = [next[index + delta], next[index]];
          await commit(next);
          const replacement = document.getElementById(button.id) as HTMLButtonElement | null;
          (replacement && !replacement.disabled ? replacement : document.getElementById(check.id))?.focus();
        });
        actions.append(button);
      }
      row.append(actions);

      row.addEventListener('dragstart', event => {
        if (filtering) { event.preventDefault(); return; }
        draggingId = app.id;
        event.dataTransfer?.setData('text/plain', app.id);
        row.classList.add('dragging');
      });
      row.addEventListener('dragend', () => {
        draggingId = null;
        row.classList.remove('dragging');
        list.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
      });
      row.addEventListener('dragover', event => {
        if (!draggingId || draggingId === app.id || filtering) return;
        event.preventDefault();
        row.classList.add('drag-over');
      });
      row.addEventListener('dragleave', () => row.classList.remove('drag-over'));
      row.addEventListener('drop', event => {
        event.preventDefault();
        row.classList.remove('drag-over');
        if (draggingId && !filtering) reorder(draggingId, app.id);
        draggingId = null;
      });

      list.append(row);
    });

    emptyNote.hidden = visibleCount > 0;
  }

  function updateToolbar() {
    const enabledCount = current.filter(item => item.enabled).length;
    const atDefaults = current.every((item, index) =>
      item.id === defaults[index].id && item.enabled === defaults[index].enabled);
    summary.textContent = t("已開啟 {0} / {1} 項", [enabledCount, current.length]);
    enableAllButton.setAttribute('aria-disabled', String(fieldset.disabled || enabledCount === current.length));
    disableAllButton.setAttribute('aria-disabled', String(fieldset.disabled || enabledCount === 0));
    resetButton.setAttribute('aria-disabled', String(fieldset.disabled || atDefaults));
  }

  function render(apps: readonly GoogleAppSetting[]) {
    current = normalizeGoogleApps(apps);
    updateToolbar();
    renderList();
  }

  filterInput.addEventListener('input', renderList);
  for (const [button, enabled, message] of [
    [enableAllButton, true, "已開啟所有 Google 應用程式。"],
    [disableAllButton, false, "已取消勾選所有 Google 應用程式。"],
  ] as const) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      void commit(current.map(item => ({ ...item, enabled })), undefined, t(message));
    });
  }
  resetButton.addEventListener('click', () => {
    if (resetButton.getAttribute('aria-disabled') === 'true') return;
    void commit(defaults, undefined, t("已恢復 Google 應用程式的預設顯示與排序。"));
  });

  render(current);
  return {
    render,
    setDisabled(disabled: boolean) {
      fieldset.disabled = disabled;
      updateToolbar();
    },
  };
}
