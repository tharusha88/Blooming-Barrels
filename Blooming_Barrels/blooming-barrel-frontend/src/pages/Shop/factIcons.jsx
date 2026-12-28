export { Droplets, Hand, Sun } from 'lucide-react';

/** A plain plant pot, drawn to match the other icons. */
export function FlowerPot({ size = 24, strokeWidth = 2, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...rest}>
      <path d="M4 7h16v4H4zM6 11l1.5 9h9L18 11" />
    </svg>
  );
}
