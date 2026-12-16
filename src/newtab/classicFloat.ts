import { t } from '../i18n';
import { extensionStorage, readStorage, writeStorage } from '../shortcuts/storage';

type WidgetKey = 'weather' | 'todos';
type Offset = { x: number; y: number };
type ClassicPositions = Partial<Record<WidgetKey, Offset>>;

const STORAGE_KEY = 'classicWidgetPositions';
const DRAG_THRESHOLD = 4;

function svgIcon(paths: string) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '14');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = paths;
  return svg;
}

const GRIP_PATHS = '<circle cx="5.5" cy="4" r="1.15" fill="currentColor"/><circle cx="10.5" cy="4" r="1.15" fill="currentColor"/><circle cx="5.5" cy="8" r="1.15" fill="currentColor"/><circle cx="10.5" cy="8" r="1.15" fill="currentColor"/><circle cx="5.5" cy="12" r="1.15" fill="currentColor"/><circle cx="10.5" cy="12" r="1.15" fill="currentColor"/>';
const RESET_PATHS = '<path d="M3.5 7A4.75 4.75 0 1 1 5 11.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M3.5 3.6V7H6.9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';

function parseOffset(value: unknown): Offset | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const { x, y } = value as Partial<Offset>;
  if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) return undefined;
  if (Math.abs(x) < 1 && Math.abs(y) < 1) return undefined;
  return { x: Math.round(x), y: Math.round(y) };
}

export function parseClassicPositions(value: unknown): ClassicPositions {
  if (!value || typeof value !== 'object') return {};
  const source = value as Record<string, unknown>;
  const result: ClassicPositions = {};
  const weather = parseOffset(source.weather);
  const todos = parseOffset(source.todos);
  if (weather) result.weather = weather;
  if (todos) result.todos = todos;
  return result;
}

export function initializeClassicFloatingWidgets() {
  const weatherCard = document.getElementById('paper-weather')!;
  const weatherHandle = weatherCard.querySelector<HTMLElement>('.weather-heading')!;
  const todoCard = document.querySelector<HTMLElement>('.todo-note')!;
  const todoHandle = todoCard.querySelector<HTMLElement>('#todo-panel > summary')!;
  const headerActions = document.querySelector<HTMLElement>('.header-actions')!;

  const makeGrip = () => {
    const grip = document.createElement('span');
    grip.className = 'classic-drag-grip';
    grip.setAttribute('aria-hidden', 'true');
    grip.title = t('拖曳以移動位置');
    grip.append(svgIcon(GRIP_PATHS));
    return grip;
  };

  const makeResetButton = (label: string, onClick: () => void) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'classic-reset-pos';
    btn.hidden = true;
    btn.setAttribute('aria-label', label);
    btn.title = label;
    btn.append(svgIcon(RESET_PATHS));
    btn.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      onClick();
    });
    return btn;
  };

  const weatherGrip = makeGrip();
  const weatherReset = makeResetButton(t('復原預設位置'), () => reset('weather'));
  weatherHandle.prepend(weatherGrip);
  weatherHandle.querySelector('#weather-refresh')!.before(weatherReset);

  const todoGrip = makeGrip();
  const todoReset = makeResetButton(t('復原預設位置'), () => reset('todos'));
  todoHandle.prepend(todoGrip);
  todoHandle.append(todoReset);

  const headerReset = document.createElement('button');
  headerReset.type = 'button';
  headerReset.id = 'classic-layout-reset';
  headerReset.className = 'classic-layout-reset';
  headerReset.hidden = true;
  headerReset.setAttribute('aria-label', t('復原卡片原始位置'));
  headerReset.title = t('復原卡片原始位置');
  headerReset.append(svgIcon(RESET_PATHS));
  headerReset.addEventListener('click', () => reset());
  headerActions.prepend(headerReset);

  const cards: Record<WidgetKey, { element: HTMLElement; handle: HTMLElement; resetBtn: HTMLButtonElement }> = {
    weather: { element: weatherCard, handle: weatherHandle, resetBtn: weatherReset },
    todos: { element: todoCard, handle: todoHandle, resetBtn: todoReset },
  };

  let positions: ClassicPositions = {};
  const isClassicDesktop = () =>
    document.documentElement.dataset.style === 'classic' && window.innerWidth >= 1100;

  function clampToViewport(element: HTMLElement, target: Offset, applied: Offset): Offset {
    const rect = element.getBoundingClientRect();
    const baseLeft = rect.left - applied.x;
    const baseTop = rect.top - applied.y;
    const maxLeft = Math.max(0, document.documentElement.clientWidth - rect.width);
    const maxTop = Math.max(0, Math.max(window.innerHeight, document.documentElement.scrollHeight) - rect.height);
    const clampedLeft = Math.min(maxLeft, Math.max(0, baseLeft + target.x));
    const clampedTop = Math.min(maxTop, Math.max(0, baseTop + target.y));
    return { x: Math.round(clampedLeft - baseLeft), y: Math.round(clampedTop - baseTop) };
  }

  function applyPositions(animate = false) {
    const active = isClassicDesktop();
    let anyMoved = false;
    (['weather', 'todos'] as const).forEach(key => {
      const { element, resetBtn } = cards[key];
      const offset = positions[key];
      const moved = Boolean(offset);
      if (moved) anyMoved = true;
      element.classList.toggle('classic-resetting', animate);
      if (offset && active) {
        const applied = {
          x: Number.parseFloat(element.style.getPropertyValue('--float-x')) || 0,
          y: Number.parseFloat(element.style.getPropertyValue('--float-y')) || 0,
        };
        const clamped = clampToViewport(element, offset, applied);
        element.style.setProperty('--float-x', `${clamped.x}px`);
        element.style.setProperty('--float-y', `${clamped.y}px`);
      } else if (offset) {
        element.style.setProperty('--float-x', `${offset.x}px`);
        element.style.setProperty('--float-y', `${offset.y}px`);
      } else {
        element.style.removeProperty('--float-x');
        element.style.removeProperty('--float-y');
      }
      element.dataset.moved = moved ? 'true' : 'false';
      resetBtn.hidden = !active || !moved;
    });
    headerReset.hidden = !active || !anyMoved;
    if (animate) {
      window.setTimeout(() => {
        weatherCard.classList.remove('classic-resetting');
        todoCard.classList.remove('classic-resetting');
      }, 280);
    }
  }

  async function persist() {
    try { await writeStorage(STORAGE_KEY, positions); } catch { /* Keep in-memory positions if storage is unavailable. */ }
  }

  function reset(key?: WidgetKey) {
    if (key) {
      if (!positions[key]) return;
      const next = { ...positions };
      delete next[key];
      positions = next;
    } else {
      if (!positions.weather && !positions.todos) return;
      positions = {};
    }
    applyPositions(true);
    void persist();
  }

  function bindDrag(key: WidgetKey) {
    const { element, handle } = cards[key];
    let suppressClick = false;

    handle.addEventListener('click', event => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    }, true);

    handle.addEventListener('pointerdown', event => {
      if (!isClassicDesktop() || event.button !== 0) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('button, a, input, select, textarea')) return;

      const startX = event.clientX;
      const startY = event.clientY;
      const origin = {
        x: Number.parseFloat(element.style.getPropertyValue('--float-x')) || 0,
        y: Number.parseFloat(element.style.getPropertyValue('--float-y')) || 0,
      };
      let current = origin;
      let dragging = false;

      const onMove = (moveEvent: PointerEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        if (!dragging) {
          if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
          dragging = true;
          element.classList.add('is-dragging');
          element.classList.remove('classic-resetting');
          handle.setPointerCapture(event.pointerId);
        }
        moveEvent.preventDefault();
        const next = clampToViewport(element, { x: origin.x + dx, y: origin.y + dy }, current);
        current = next;
        element.style.setProperty('--float-x', `${next.x}px`);
        element.style.setProperty('--float-y', `${next.y}px`);
      };

      const finish = (commit: boolean) => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
        element.classList.remove('is-dragging');
        if (!dragging) return;
        suppressClick = true;
        window.setTimeout(() => { suppressClick = false; }, 0);
        if (commit) {
          const parsed = parseOffset(current);
          const next = { ...positions };
          if (parsed) next[key] = parsed; else delete next[key];
          positions = next;
          applyPositions(false);
          void persist();
        } else {
          applyPositions(false);
        }
      };

      const onUp = () => finish(true);
      const onCancel = () => finish(false);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    });
  }

  bindDrag('weather');
  bindDrag('todos');

  window.addEventListener('resize', () => {
    applyPositions(false);
  });

  async function load() {
    try { positions = parseClassicPositions(await readStorage(STORAGE_KEY)); } catch { positions = {}; }
    applyPositions(false);
  }

  if (extensionStorage()) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local' || !changes[STORAGE_KEY]) return;
      positions = parseClassicPositions(changes[STORAGE_KEY].newValue);
      applyPositions(false);
    });
  } else {
    window.addEventListener('storage', event => {
      if (event.key === STORAGE_KEY || event.key === null) void load();
    });
  }

  void load();

  return {
    sync() { applyPositions(false); },
  };
}
