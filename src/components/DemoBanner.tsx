import { Info } from 'lucide-react';

export function DemoBanner() {
  return (
    <div
      role="status"
      aria-label="Demo sürümü bilgilendirmesi"
      className="w-full bg-gradient-to-r from-[#E3F4FC] via-[#D6EFFB] to-[#E3F4FC] border-b border-[#89CFF0]/45 text-sky-950"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2.5 px-4 py-2 text-center text-[11.5px] sm:text-xs font-medium">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#1D7BA8] shadow-2xs shrink-0">
          <Info className="h-3 w-3 text-[#45AEE0]" strokeWidth={2.2} />
          Demo
        </span>
        <span className="leading-snug text-sky-950/90">
          Bu uygulama <strong className="font-semibold text-sky-950">Perle Rare</strong> için
          hazırlanmış interaktif bir demo sürümdür; gerçek sipariş ve kart tahsilatı yapılmaz.
        </span>
      </div>
    </div>
  );
}
