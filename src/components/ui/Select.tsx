import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface SelectOption {
  value: string;
  label: string;
  /** Muted secondary text shown under the label in the menu. */
  description?: string;
  /** Leading visual, e.g. <StackIcon />. Shown in the trigger and the menu. */
  icon?: ReactNode;
  /** Options sharing a group are rendered under one header, in first-seen order. */
  group?: string;
  disabled?: boolean;
}

export interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  /** Goes on the trigger button so `<label htmlFor>` names it. */
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  title?: string;
  placeholder?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  /** Classes for the outer wrapper (width usually goes here). */
  className?: string;
  /** Classes for the trigger button (e.g. font-mono). */
  triggerClassName?: string;
  /** Minimum menu width in px; the menu is never narrower than the trigger. */
  menuMinWidth?: number;
}

const MENU_MAX_HEIGHT = 300;
const GAP = 4;
const EDGE = 8;

interface Position {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  placement: 'bottom' | 'top';
}

/**
 * Select-only combobox (WAI-ARIA APG pattern). Focus stays on the trigger;
 * the active option is announced through aria-activedescendant. The menu is
 * portaled to <body> so overflow-hidden parents never clip it.
 */
export function Select({
  value,
  onChange,
  options,
  id,
  title,
  placeholder = 'Select...',
  disabled,
  size = 'sm',
  className,
  triggerClassName,
  menuMinWidth = 0,
  ...aria
}: SelectProps) {
  const autoId = useId();
  const triggerId = id ?? `${autoId}-trigger`;
  const listboxId = `${autoId}-listbox`;
  const optionId = (i: number) => `${autoId}-opt-${i}`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const typeahead = useRef({ text: '', at: 0 });

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [pos, setPos] = useState<Position | null>(null);
  const [scopeClass, setScopeClass] = useState('');

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  /** Groups in first-seen order, keeping each option's index into `options`. */
  const groups = useMemo(() => {
    const out: { name: string | undefined; items: { option: SelectOption; index: number }[] }[] = [];
    options.forEach((option, index) => {
      let g = out.find((x) => x.name === option.group);
      if (!g) out.push((g = { name: option.group, items: [] }));
      g.items.push({ option, index });
    });
    return out;
  }, [options]);

  const enabledIndexes = useMemo(() => options.flatMap((o, i) => (o.disabled ? [] : [i])), [options]);

  const place = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const r = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const menuHeight = Math.min(menuRef.current?.scrollHeight ?? MENU_MAX_HEIGHT, MENU_MAX_HEIGHT);
    const below = vh - r.bottom - GAP - EDGE;
    const above = r.top - GAP - EDGE;
    const placement: Position['placement'] = below < menuHeight && above > below ? 'top' : 'bottom';
    const maxHeight = Math.max(120, Math.min(MENU_MAX_HEIGHT, placement === 'bottom' ? below : above));
    const width = Math.min(Math.max(r.width, menuMinWidth), vw - EDGE * 2);
    const left = Math.min(Math.max(EDGE, r.left), vw - width - EDGE);
    const top = placement === 'bottom' ? r.bottom + GAP : r.top - GAP - Math.min(menuHeight, maxHeight);
    setPos({ top, left, width, maxHeight, placement });
  }, [menuMinWidth]);

  const openMenu = useCallback(
    (focusIndex?: number) => {
      if (disabled) return;
      const scope = triggerRef.current?.closest('.preview-light, .preview-dark');
      setScopeClass(scope ? (scope.classList.contains('preview-dark') ? 'preview-dark' : 'preview-light') : '');
      setActive(focusIndex ?? (selectedIndex >= 0 && !options[selectedIndex].disabled ? selectedIndex : (enabledIndexes[0] ?? -1)));
      setOpen(true);
    },
    [disabled, enabledIndexes, options, selectedIndex],
  );

  const close = useCallback((refocus = true) => {
    setOpen(false);
    setPos(null);
    if (refocus) triggerRef.current?.focus();
  }, []);

  const commit = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    if (option.value !== value) onChange(option.value);
    close();
  };

  // Position before paint, then again once the menu has its real height.
  useLayoutEffect(() => {
    if (!open) return;
    place();
    const raf = requestAnimationFrame(place);
    return () => cancelAnimationFrame(raf);
  }, [open, place, options.length]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !triggerRef.current?.contains(t)) close(false);
    };
    const onViewport = () => place();
    document.addEventListener('pointerdown', onPointer);
    window.addEventListener('resize', onViewport);
    window.addEventListener('scroll', onViewport, true);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('resize', onViewport);
      window.removeEventListener('scroll', onViewport, true);
    };
  }, [open, close, place]);

  useEffect(() => {
    if (!open || active < 0) return;
    document.getElementById(optionId(active))?.scrollIntoView({ block: 'nearest' });
    // optionId is derived from a stable useId value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, active]);

  const move = (delta: number) => {
    if (!enabledIndexes.length) return;
    const pos = enabledIndexes.indexOf(active);
    const next = pos === -1 ? (delta > 0 ? 0 : enabledIndexes.length - 1) : Math.min(enabledIndexes.length - 1, Math.max(0, pos + delta));
    setActive(enabledIndexes[next]);
  };

  const runTypeahead = (char: string) => {
    const now = Date.now();
    const state = typeahead.current;
    state.text = now - state.at > 600 ? char : state.text + char;
    state.at = now;
    const query = state.text.toLowerCase();
    const start = open ? active + 1 : selectedIndex + 1;
    const order = [...enabledIndexes.filter((i) => i >= start), ...enabledIndexes.filter((i) => i < start)];
    const hit = order.find((i) => options[i].label.toLowerCase().startsWith(query));
    if (hit === undefined) return;
    if (open) setActive(hit);
    else if (options[hit].value !== value) onChange(options[hit].value);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        openMenu(e.key === 'ArrowUp' ? enabledIndexes[enabledIndexes.length - 1] : undefined);
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        openMenu(e.key === 'Home' ? enabledIndexes[0] : enabledIndexes[enabledIndexes.length - 1]);
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        runTypeahead(e.key);
      }
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        move(1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        move(-1);
        break;
      case 'Home':
        e.preventDefault();
        setActive(enabledIndexes[0] ?? -1);
        break;
      case 'End':
        e.preventDefault();
        setActive(enabledIndexes[enabledIndexes.length - 1] ?? -1);
        break;
      case 'PageDown':
        e.preventDefault();
        move(8);
        break;
      case 'PageUp':
        e.preventDefault();
        move(-8);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (active >= 0) commit(active);
        break;
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        close();
        break;
      case 'Tab':
        close(false);
        break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) runTypeahead(e.key);
    }
  };

  const height = size === 'md' ? 'h-9 text-[13px]' : 'h-8 text-xs';

  return (
    <span className={cn('relative inline-flex min-w-0', className)}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        aria-label={aria['aria-label']}
        aria-labelledby={aria['aria-labelledby']}
        title={title}
        disabled={disabled}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onKeyDown}
        className={cn(
          'focus-ring flex w-full min-w-0 items-center gap-2 rounded-md border bg-background pl-2.5 pr-2 text-left font-medium text-foreground transition-colors',
          open ? 'border-border-strong' : 'border-border hover:border-border-strong',
          'disabled:cursor-not-allowed disabled:opacity-50',
          height,
          triggerClassName,
        )}
      >
        {selected?.icon && <span className="flex shrink-0 items-center">{selected.icon}</span>}
        <span className={cn('min-w-0 flex-1 truncate', !selected && 'text-muted-foreground')}>{selected?.label ?? placeholder}</span>
        <ChevronDown size={13} aria-hidden className={cn('shrink-0 text-muted-foreground transition-transform duration-150', open && 'rotate-180')} />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-labelledby={aria['aria-labelledby'] ?? (aria['aria-label'] ? undefined : triggerId)}
            aria-label={aria['aria-label']}
            tabIndex={-1}
            data-lenis-prevent
            onMouseDown={(e) => e.preventDefault() /* keep focus on the trigger */}
            style={pos ? { top: pos.top, left: pos.left, width: pos.width, maxHeight: pos.maxHeight } : { top: -9999, left: -9999, visibility: 'hidden' }}
            className={cn(
              scopeClass,
              'scrollbar-thin fixed z-[70] overflow-y-auto overscroll-contain rounded-lg border border-border-strong bg-background p-1 text-foreground shadow-lg shadow-black/10',
              pos?.placement === 'top' ? 'origin-bottom' : 'origin-top',
              'animate-pop-in',
            )}
          >
            {groups.map((g, gi) => {
              const headerId = `${autoId}-group-${gi}`;
              const items = g.items.map(({ option, index }) => {
                const isSelected = index === selectedIndex;
                return (
                  <div
                    key={option.value}
                    id={optionId(index)}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={option.disabled || undefined}
                    onPointerMove={() => !option.disabled && active !== index && setActive(index)}
                    onClick={() => commit(index)}
                    className={cn(
                      'flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-[13px]',
                      index === active && 'bg-muted',
                      option.disabled && 'cursor-not-allowed opacity-50',
                    )}
                  >
                    {option.icon && <span className="flex shrink-0 items-center">{option.icon}</span>}
                    <span className="min-w-0 flex-1">
                      <span className={cn('block truncate', isSelected && 'font-medium')}>{option.label}</span>
                      {option.description && <span className="block truncate text-[11px] text-muted-foreground">{option.description}</span>}
                    </span>
                    <Check size={14} aria-hidden className={cn('shrink-0', isSelected ? 'text-foreground' : 'invisible')} />
                  </div>
                );
              });
              return g.name ? (
                <div key={g.name} role="group" aria-labelledby={headerId} className={cn(gi > 0 && 'mt-1 border-t border-border pt-1')}>
                  <div id={headerId} className="px-2 pb-1 pt-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    {g.name}
                  </div>
                  {items}
                </div>
              ) : (
                <div key={`ungrouped-${gi}`}>{items}</div>
              );
            })}
            {options.length === 0 && <div className="px-2 py-1.5 text-[13px] text-muted-foreground">No options</div>}
          </div>,
          document.body,
        )}
    </span>
  );
}
