export function ForkloreMark({ className = 'w-7 h-7 text-juicy-coral shrink-0' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M9 4v7.5a3.5 3.5 0 0 0 3.5 3.5h0A3.5 3.5 0 0 0 16 11.5V4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M12.5 4v20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M20 6c0 5-2 7.5-2 11.5V24"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
