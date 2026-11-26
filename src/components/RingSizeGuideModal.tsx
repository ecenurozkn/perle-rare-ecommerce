import { useEffect, useState } from 'react';
import { Calculator, CheckCircle2, Ruler, X } from 'lucide-react';
import { RING_SIZE_GUIDE } from '../data/catalog';
import type { RingSize } from '../types';

interface RingSizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSize?: (size: RingSize) => void;
}

export function RingSizeGuideModal({
  isOpen,
  onClose,
  onSelectSize,
}: RingSizeGuideModalProps) {
  const [measuredMm, setMeasuredMm] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parsedMm = Number(measuredMm.replace(',', '.'));
  let recommendedSize: RingSize | null = null;
  if (!Number.isNaN(parsedMm) && parsedMm >= 48 && parsedMm <= 66) {
    let closest = RING_SIZE_GUIDE[0];
    let minDiff = Math.abs(parsedMm - closest.circumferenceMm);
    for (const row of RING_SIZE_GUIDE) {
      const diff = Math.abs(parsedMm - row.circumferenceMm);
      if (diff < minDiff) {
        minDiff = diff;
        closest = row;
      }
    }
    recommendedSize = closest.size;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Yüzük Ölçü Rehberi"
    >
      <div
        className="fixed inset-0 bg-slate-900/30 backdrop-blur-md"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 sm:p-8 shadow-float space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E3F4FC] text-[#1D7BA8]">
              <Ruler className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#45AEE0]">
                Ölçü Rehberi
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-slate-900">
                Parmak Ölçümü Nasıl Bulurum?
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-50 text-slate-400 hover:bg-[#E3F4FC] hover:text-sky-950 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3-Step Paper/String Measurement Instructions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              step: '01',
              title: 'Şerit Sarın',
              text: 'İnce bir kağıt şeridi veya ipi yüzük takacağınız parmağın çevresine sarın.',
            },
            {
              step: '02',
              title: 'İşaretleyin',
              text: 'İpin kesiştiği noktayı kalemle işaretleyin (eklem yerinden rahat geçmeli).',
            },
            {
              step: '03',
              title: 'Cetvelle Ölçün',
              text: 'İşaretli uzunluğu cetvelde milimetre (mm) cinsinden ölçüp aşağıya girin.',
            },
          ].map((item) => (
            <div key={item.step} className="rounded-2xl bg-slate-50 p-3.5">
              <span className="text-[11px] font-bold text-[#45AEE0]">{item.step}</span>
              <p className="mt-1 text-xs font-semibold text-slate-900">{item.title}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">{item.text}</p>
            </div>
          ))}
        </div>

        {/* Interactive MM Calculator */}
        <div className="rounded-2xl bg-[#F2FAFE] p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-950">
            <Calculator className="h-4 w-4 text-[#45AEE0]" />
            <span>Hızlı Beden Hesaplayıcı (Parmak Çevresi · mm)</span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="text"
              inputMode="decimal"
              value={measuredMm}
              onChange={(e) => setMeasuredMm(e.target.value)}
              placeholder="Örn: 54.4 mm"
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#89CFF0] focus:outline-none focus:ring-2 focus:ring-[#89CFF0]/30"
            />
            {recommendedSize && (
              <div className="inline-flex items-center justify-between sm:justify-start gap-2.5 rounded-xl bg-white px-3.5 py-2 shadow-2xs">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-950">
                  <CheckCircle2 className="h-4 w-4 text-[#45AEE0]" />
                  Önerilen: {recommendedSize} No
                </span>
                {onSelectSize && (
                  <button
                    type="button"
                    onClick={() => onSelectSize(recommendedSize)}
                    className="rounded-lg bg-[#89CFF0] px-2.5 py-1 text-[11px] font-semibold text-sky-950 hover:bg-[#67BFE9] transition-colors"
                  >
                    Seç
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Size Conversion Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-100">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10.5px]">
              <tr>
                <th className="px-4 py-3 font-semibold">Beden</th>
                <th className="px-4 py-3 font-semibold">İç Çap (mm)</th>
                <th className="px-4 py-3 font-semibold">Çevre (mm)</th>
                <th className="px-4 py-3 font-semibold">TR Karşılığı</th>
                {onSelectSize && <th className="px-4 py-3 text-right font-semibold">İşlem</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {RING_SIZE_GUIDE.map((row) => (
                <tr
                  key={row.size}
                  className={recommendedSize === row.size ? 'bg-[#F2FAFE]' : 'bg-white'}
                >
                  <td className="px-4 py-3 font-semibold text-slate-900">{row.size} Numara</td>
                  <td className="px-4 py-3 text-slate-600">{row.diameterMm.toFixed(1)} mm</td>
                  <td className="px-4 py-3 text-slate-600">{row.circumferenceMm.toFixed(1)} mm</td>
                  <td className="px-4 py-3 text-slate-600">{row.trEquivalent}</td>
                  {onSelectSize && (
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectSize(row.size)}
                        className="rounded-full bg-[#E3F4FC] px-3 py-1 text-[11px] font-semibold text-sky-950 hover:bg-[#89CFF0] transition-colors"
                      >
                        Bunu Seç
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
