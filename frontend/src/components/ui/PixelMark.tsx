import { cn } from '@/lib/utils';

interface PixelMarkProps {
  mode?: 'light' | 'dark';
  className?: string;
}

/**
 * Aksen grafis 3 kotak piksel resmi Gendigital.id (melambangkan 3 pendiri
 * yang tumbuh dari bawah ke atas dalam palet biru resmi).
 */
export function PixelMark({ mode = 'light', className }: PixelMarkProps) {
  const topColor = mode === 'dark' ? 'bg-[#00A8FF]' : 'bg-[#42B0FF]';
  return (
    <span
      aria-hidden="true"
      className={cn('inline-grid grid-cols-2 grid-rows-2 gap-0.5 w-3.5 h-3.5 shrink-0', className)}
    >
      <span className="w-full h-full" />
      <span className={cn('w-full h-full rounded-[1px]', topColor)} />
      <span className="w-full h-full rounded-[1px] bg-[#1E6BFF]" />
      <span className="w-full h-full rounded-[1px] bg-[#1E6BFF]" />
    </span>
  );
}
