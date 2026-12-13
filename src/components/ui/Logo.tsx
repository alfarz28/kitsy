export function LogoMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <rect width="32" height="32" rx="7" className="fill-foreground" />
      <path d="M9 9h14v4H13v10H9z" className="fill-background" />
      <path d="M16 16h7v7h-7z" className="fill-accent" />
    </svg>
  );
}
