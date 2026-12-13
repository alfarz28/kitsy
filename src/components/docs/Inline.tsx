import { Link } from 'react-router-dom';
import { parseInline } from '@/features/docs/inline';

const linkClass = 'focus-ring rounded-sm font-medium text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground';

export function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((t, i) => {
        switch (t.kind) {
          case 'bold':
            return (
              <strong key={i} className="font-semibold text-foreground">
                {t.value}
              </strong>
            );
          case 'code':
            return (
              <code key={i} className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
                {t.value}
              </code>
            );
          case 'link':
            return t.href.startsWith('/') ? (
              <Link key={i} to={t.href} className={linkClass}>
                {t.value}
              </Link>
            ) : (
              <a key={i} href={t.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {t.value}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            );
          default:
            return <span key={i}>{t.value}</span>;
        }
      })}
    </>
  );
}
