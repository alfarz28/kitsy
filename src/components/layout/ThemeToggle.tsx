import { Contrast } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/ui/Button';

/** Flips between light and dark. "Follow system" stays available in the command palette. */
export function ThemeToggle() {
  const { resolved, setPreference } = useTheme();
  const next = resolved === 'dark' ? 'light' : 'dark';
  const label = `Switch to ${next} theme`;
  return (
    <Button variant="ghost" size="icon-sm" onClick={() => setPreference(next)} aria-label={label} title={label}>
      <Contrast size={16} strokeWidth={1.75} aria-hidden />
    </Button>
  );
}
