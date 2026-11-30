import React from 'react';
import { Award, CheckCircle2, Droplets, Printer, ShieldCheck, Sparkles, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface Props {
  productName: string;
  codeHint: string;
  pointsEarned: number;
  verifiedDate: string;
  customerName: string;
  onClose: () => void;
}

export const BottleCertificateModal: React.FC<Props> = ({
  productName,
  codeHint,
  pointsEarned,
  verifiedDate,
  customerName,
  onClose,
}) => {
  const lower = productName.toLowerCase();

  const careGuide = lower.includes('copper')
    ? {
        material: '99.9% Pure Ayurveda-Grade Hammered Copper',
        tip1: 'Store water overnight (6–8 hours) for natural Tamra Jal copper enrichment.',
        tip2: 'Clean weekly using lemon juice & rock salt; avoid dishwashers or abrasive scrubbers.',
      }
    : lower.includes('glass')
    ? {
        material: 'High-Borosilicate Thermal Shock-Resistant Glass',
        tip1: 'Safe for infused detox water, iced herbal teas, and temperatures up to 120°C.',
        tip2: 'Hand-wash the natural bamboo cap and air-dry upright after rinsing.',
      }
    : {
        material: 'Food-Grade 304 Double-Walled Vacuum Stainless Steel',
        tip1: 'Pre-condition with hot or cold water for 2 minutes to maximize 24-hour thermal lock.',
        tip2: 'Do not use for carbonated beverages or microwave heating.',
      };

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-up">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border-2 border-brand-yellow">
        {/* Header */}
        <div className="bg-aubergine-aurora text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo size={36} variant="light" />
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-widest text-brand-yellow">
                Official Digital Provenance
              </div>
              <h3 className="font-extrabold text-base">Certificate of Bottle Authenticity</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Certificate Body */}
        <div className="p-6 space-y-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-brand-yellow/20 via-white to-aubergine/5 border border-aubergine/15 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold mb-2">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>100% GENUINE FACTORY SEAL VERIFIED</span>
            </div>
            <div className="text-lg font-extrabold text-aubergine">{productName}</div>
            <div className="text-xs text-gray-500 mt-1">
              Registered to <strong className="text-aubergine">{customerName}</strong> &bull; {verifiedDate}
            </div>

            <div className="mt-4 pt-3 border-t border-aubergine/10 grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-[10px] uppercase font-bold text-gray-400">Serial Suffix</div>
                <div className="font-mono font-extrabold text-xs text-aubergine mt-0.5">***{codeHint}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-gray-400">Points Credited</div>
                <div className="font-extrabold text-xs text-emerald-700 mt-0.5">+{pointsEarned} pts</div>
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-gray-400">Eco Offset</div>
                <div className="font-extrabold text-xs text-aubergine mt-0.5">156 Bottles/yr</div>
              </div>
            </div>
          </div>

          {/* Material & Care Guide */}
          <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-aubergine">
              <Droplets className="w-4 h-4 text-brand-yellow fill-brand-yellow" />
              <span>{careGuide.material}</span>
            </div>
            <ul className="text-xs text-gray-600 space-y-1.5 pl-1">
              <li className="flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-aubergine shrink-0 mt-0.5" />
                <span>{careGuide.tip1}</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-aubergine shrink-0 mt-0.5" />
                <span>{careGuide.tip2}</span>
              </li>
            </ul>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              onClick={() => window.print()}
              className="flex-1 py-2.5 px-4 rounded-xl border border-aubergine text-aubergine hover:bg-aubergine/5 font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl bg-aubergine text-white hover:bg-aubergine-light font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 text-brand-yellow" />
              <span>Done</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
