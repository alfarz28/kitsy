import { Link } from 'react-router-dom';
import { LogoMark } from '@/components/ui/Logo';
import { SITE_CONFIG } from '@/config/site';

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-8 text-[13px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2">
          <LogoMark size={16} />
          <span>
            Kitsy. Copy the code, own the code. Open source under the MIT License.
          </span>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link className="focus-ring rounded hover:text-foreground" to="/docs">Docs</Link>
          <Link className="focus-ring rounded hover:text-foreground" to="/modules">Modules</Link>
          <Link className="focus-ring rounded hover:text-foreground" to="/templates">Templates</Link>
          <Link className="focus-ring rounded hover:text-foreground" to="/studio/starter">Route Starter</Link>
          <Link className="focus-ring rounded hover:text-foreground" to="/studio/rbac">RBAC Studio</Link>
          <Link className="focus-ring rounded hover:text-foreground" to="/studio/tokens">Token Studio</Link>
          <a className="focus-ring rounded hover:text-foreground" href={SITE_CONFIG.githubUrl} target="_blank" rel="noopener noreferrer">
            GitHub<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </nav>
      </div>
    </footer>
  );
}
