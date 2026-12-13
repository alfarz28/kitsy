import { useEffect, useMemo, useRef, useState, type ComponentType, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Blocks, BookOpen, CornerDownLeft, FolderTree, Layers, LayoutTemplate, Monitor, Moon, MousePointerClick, Search, ShieldCheck, Sun, type LucideProps } from 'lucide-react';
import { useCommandPalette } from '@/context/CommandPaletteContext';
import { useTheme } from '@/context/ThemeContext';
import { useStackPreference } from '@/context/StackPreferenceContext';
import { ALL_MODULES, moduleSearchFields } from '@/registry';
import { getCategory } from '@/registry/categories';
import { STACKS } from '@/registry/stacks';
import { rankItems, type SearchField } from '@/lib/search';
import { cn } from '@/lib/cn';
import { Kbd } from '@/components/ui/Kbd';
import { StackIcon } from '@/components/module/StackIcon';
import { lockScroll } from '@/lib/smooth-scroll';
import type { StackId } from '@/registry/types';
import { DOC_PAGES, docHref } from '@/features/docs/pages';
import { tocOf } from '@/features/docs/markdown';

type Group = 'Docs' | 'Modules' | 'Studios' | 'Pages' | 'Actions';

interface PaletteItem {
  id: string;
  group: Group;
  title: string;
  hint?: string;
  icon: ComponentType<LucideProps>;
  stack?: StackId;
  fields: SearchField[];
  run: () => void;
}

const GROUP_ORDER: Group[] = ['Docs', 'Modules', 'Studios', 'Pages', 'Actions'];

export function CommandPalette() {
  const { open, setOpen } = useCommandPalette();
  if (!open) return null;
  return createPortal(<PaletteDialog onClose={() => setOpen(false)} />, document.body);
}

function PaletteDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const { setPreference } = useTheme();
  const { preferredStack, setPreferredStack } = useStackPreference();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    const release = lockScroll();
    return () => {
      release();
      previous?.focus?.();
    };
  }, []);

  const items = useMemo<PaletteItem[]>(() => {
    const go = (to: string) => () => {
      navigate(to);
      onClose();
    };
    const modules: PaletteItem[] = ALL_MODULES.map((m) => ({
      id: `module:${m.slug}`,
      group: 'Modules',
      title: m.title,
      hint: getCategory(m.category).shortLabel,
      icon: Blocks,
      fields: moduleSearchFields(m),
      run: go(`/modules/${m.slug}`),
    }));
    const docs: PaletteItem[] = DOC_PAGES.map((d) => ({
      id: `doc:${d.slug}`,
      group: 'Docs',
      title: d.title,
      hint: 'Docs',
      icon: BookOpen,
      fields: [
        { text: d.title, weight: 3 },
        { text: tocOf(d).map((h) => h.text).join(' '), weight: 1.5 },
        { text: d.lead, weight: 0.5 },
      ],
      run: go(docHref(d)),
    }));
    const studios: PaletteItem[] = [
      { id: 'studio:starter', title: 'Project & Route Starter', hint: 'Setup script, route list, router and nav', icon: FolderTree, to: '/studio/starter', kw: 'scaffold routes router project setup vite next vue angular' },
      { id: 'studio:rbac', title: 'RBAC Studio', hint: 'Role × resource × action matrix', icon: ShieldCheck, to: '/studio/rbac', kw: 'permissions roles generator' },
      { id: 'studio:shadows', title: 'Shadow & Elevation Studio', hint: 'Multi-layer box-shadow builder', icon: Layers, to: '/studio/tokens?tab=shadows', kw: 'tokens elevation box-shadow' },
      { id: 'studio:buttons', title: 'Button Style Playground', hint: 'Variants, radius, icons, states', icon: MousePointerClick, to: '/studio/tokens?tab=buttons', kw: 'tokens button customizer' },
    ].map((s) => ({
      id: s.id,
      group: 'Studios' as const,
      title: s.title,
      hint: s.hint,
      icon: s.icon,
      fields: [
        { text: s.title, weight: 3 },
        { text: s.kw, weight: 1.5 },
      ],
      run: go(s.to),
    }));
    const pages: PaletteItem[] = [
      { id: 'page:home', title: 'Overview', to: '/', icon: Blocks },
      { id: 'page:modules', title: 'Module catalog', to: '/modules', icon: Blocks },
      { id: 'page:templates', title: 'Templates gallery', to: '/templates', icon: LayoutTemplate },
      { id: 'page:charts', title: 'Charts showcase', to: '/charts', icon: BarChart3 },
    ].map((p) => ({ id: p.id, group: 'Pages' as const, title: p.title, icon: p.icon, fields: [{ text: p.title, weight: 3 }], run: go(p.to) }));
    const actions: PaletteItem[] = [
      { id: 'action:dark', title: 'Switch to Dark Mode', icon: Moon, run: () => setPreference('dark') },
      { id: 'action:light', title: 'Switch to Light Mode', icon: Sun, run: () => setPreference('light') },
      { id: 'action:system', title: 'Use System Theme', icon: Monitor, run: () => setPreference('system') },
    ].map((a) => ({ ...a, group: 'Actions' as const, fields: [{ text: a.title, weight: 3 }, { text: 'theme appearance', weight: 1 }], run: () => { a.run(); onClose(); } }));
    const stackActions: PaletteItem[] = STACKS.map((s) => ({
      id: `action:stack:${s.id}`,
      group: 'Actions',
      title: `Set Default Stack: ${s.label}`,
      hint: s.id === preferredStack ? 'current' : undefined,
      icon: Blocks,
      stack: s.id,
      fields: [
        { text: `Set Default Stack: ${s.label}`, weight: 3 },
        { text: `${s.id} preferred framework`, weight: 1.5 },
      ],
      run: () => {
        setPreferredStack(s.id);
        onClose();
      },
    }));
    return [...docs, ...modules, ...studios, ...pages, ...actions, ...stackActions];
  }, [navigate, onClose, setPreference, preferredStack, setPreferredStack]);

  const results = useMemo(() => {
    if (!query.trim()) {
      // Empty query: show studios, pages, a few featured modules and theme actions; hide the long stack list.
      return items.filter((i) => i.group !== 'Actions' || !i.id.startsWith('action:stack')).filter((i) => i.group !== 'Modules' || ALL_MODULES.find((m) => `module:${m.slug}` === i.id)?.featured);
    }
    const ranked = rankItems(items, query, (i) => i.fields);
    return GROUP_ORDER.flatMap((g) => ranked.filter((r) => r.group === g));
  }, [items, query]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((a) => (results.length ? (a + 1) % results.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((a) => (results.length ? (a - 1 + results.length) % results.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      results[active]?.run();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    } else if (event.key === 'Tab') {
      // Keep focus in the search field; the list is navigated with arrow keys.
      event.preventDefault();
      inputRef.current?.focus();
    }
  };

  let lastGroup: Group | null = null;
  const activeId = results[active] ? `palette-${results[active].id}` : undefined;

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-3 pt-[12vh]" onKeyDown={onKeyDown}>
      <div className="animate-fade-in absolute inset-0 bg-black/45" onClick={onClose} aria-hidden />
      <div role="dialog" aria-modal="true" aria-label="Command palette" className="animate-pop-in relative w-full max-w-[620px] overflow-hidden rounded-xl border border-border bg-background shadow-[0_24px_64px_-12px_rgba(0,0,0,0.35)]">
        <div className="flex items-center gap-2.5 border-b border-border px-4">
          <Search size={16} strokeWidth={1.75} className="shrink-0 text-muted-foreground" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search modules, studios, actions..."
            aria-label="Search"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={activeId}
            autoComplete="off"
            spellCheck={false}
            className="h-12 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
          />
          <Kbd>Esc</Kbd>
        </div>
        <div ref={listRef} id="palette-results" role="listbox" aria-label="Results" data-lenis-prevent className="scrollbar-thin max-h-[min(420px,60vh)] overflow-y-auto overscroll-contain p-2">
          {results.length === 0 && (
            <div className="px-3 py-10 text-center text-sm text-muted-foreground">
              No matches for <span className="font-medium text-foreground">"{query}"</span>. Try a stack name like <span className="font-mono">vue</span> or a tag like <span className="font-mono">auth</span>.
            </div>
          )}
          {results.map((item, index) => {
            const header = item.group !== lastGroup ? item.group : null;
            lastGroup = item.group;
            const Icon = item.icon;
            return (
              <div key={item.id}>
                {header && <div className="px-2.5 pb-1 pt-2.5 font-mono text-[11px] text-muted-foreground">{header}</div>}
                <div
                  id={`palette-${item.id}`}
                  role="option"
                  aria-selected={index === active}
                  data-index={index}
                  onMouseMove={() => index !== active && setActive(index)}
                  onClick={item.run}
                  className={cn('flex h-10 items-center gap-2.5 rounded-md px-2.5 text-sm', index === active ? 'bg-muted text-foreground' : 'text-foreground/90')}
                >
                  {item.stack ? <StackIcon stack={item.stack} size={16} /> : <Icon size={16} strokeWidth={1.75} className="shrink-0 text-muted-foreground" aria-hidden />}
                  <span className="flex-1 truncate">{item.title}</span>
                  {item.hint && <span className="hidden truncate text-xs text-muted-foreground sm:inline">{item.hint}</span>}
                  {index === active && <CornerDownLeft size={13} className="shrink-0 text-muted-foreground" aria-hidden />}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-4 border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> navigate</span>
          <span className="flex items-center gap-1"><Kbd>↵</Kbd> open</span>
          <span className="flex items-center gap-1"><Kbd>Esc</Kbd> close</span>
        </div>
      </div>
    </div>
  );
}
