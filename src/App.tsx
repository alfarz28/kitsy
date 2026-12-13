import { Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { StackPreferenceProvider } from '@/context/StackPreferenceContext';
import { CommandPaletteProvider } from '@/context/CommandPaletteContext';
import { AppShell } from '@/components/layout/AppShell';
import { HomePage } from '@/pages/HomePage';
import { CatalogPage } from '@/pages/CatalogPage';
import { ModuleDetailPage } from '@/pages/ModuleDetailPage';
import { TemplatesPage } from '@/pages/TemplatesPage';
import { RbacStudioPage } from '@/pages/RbacStudioPage';
import { TokenStudioPage } from '@/pages/TokenStudioPage';
import { StarterStudioPage } from '@/pages/StarterStudioPage';
import { ChartsPage } from '@/pages/ChartsPage';
import { DocsPage } from '@/pages/DocsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export default function App() {
  return (
    <ThemeProvider>
      <StackPreferenceProvider>
        <CommandPaletteProvider>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<HomePage />} />
              <Route path="modules" element={<CatalogPage />} />
              <Route path="modules/:slug" element={<ModuleDetailPage />} />
              <Route path="templates" element={<TemplatesPage />} />
              <Route path="docs" element={<DocsPage />} />
              <Route path="docs/:slug" element={<DocsPage />} />
              <Route path="charts" element={<ChartsPage />} />
              <Route path="studio/starter" element={<StarterStudioPage />} />
              <Route path="studio/rbac" element={<RbacStudioPage />} />
              <Route path="studio/tokens" element={<TokenStudioPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </CommandPaletteProvider>
      </StackPreferenceProvider>
    </ThemeProvider>
  );
}
