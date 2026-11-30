export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center font-display text-3xl leading-none font-semibold tracking-[0.13em] text-highlight ${className}`}>
      ITTRAFA
    </span>
  );
}
