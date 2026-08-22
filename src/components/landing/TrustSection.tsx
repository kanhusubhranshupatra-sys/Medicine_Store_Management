import React from 'react';
import { Star, ShieldCheck, HeartPulse, Award, CheckCircle } from 'lucide-react';

export const TrustSection: React.FC = () => {
  const testimonials = [
    {
      name: 'Dr. Sarah Jenkins, PharmD',
      role: 'Chief Pharmacist, St. Jude Community Health',
      quote: 'Medzo helped us reduce medicine expiry wastage by 94% in our first quarter. The visual 30-day warning radar makes daily shelf audits enjoyable.',
      avatar: 'SJ',
    },
    {
      name: 'Marcus Vance',
      role: 'Operations Director, Apex Medical Clinic',
      quote: 'The quick POS dispense interface is blazingly fast. Our counter staff can bill prescriptions and monitor low stock thresholds without confusion.',
      avatar: 'MV',
    },
    {
      name: 'Elena Rostova',
      role: 'Head Nurse & Inventory Lead',
      quote: 'Dr. Zoey and the friendly animations bring a joyful energy to what used to be a stressful chore. Batch tracking has never been this simple.',
      avatar: 'ER',
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Compliance Badges Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-16 border-b border-slate-100 text-center">
          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex flex-col items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-emerald-600 mb-1" />
            <span className="text-sm font-bold text-slate-900">100% Traceability</span>
            <span className="text-[11px] text-slate-500">Every Batch & Lot Number</span>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex flex-col items-center justify-center">
            <HeartPulse className="w-6 h-6 text-emerald-600 mb-1" />
            <span className="text-sm font-bold text-slate-900">Zero Spoilage Target</span>
            <span className="text-[11px] text-slate-500">Automated Expiry Alerts</span>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex flex-col items-center justify-center">
            <Award className="w-6 h-6 text-emerald-600 mb-1" />
            <span className="text-sm font-bold text-slate-900">FEFO & FIFO Ready</span>
            <span className="text-[11px] text-slate-500">First-Expiry-First-Out Logic</span>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex flex-col items-center justify-center">
            <CheckCircle className="w-6 h-6 text-emerald-600 mb-1" />
            <span className="text-sm font-bold text-slate-900">Instant CSV Backup</span>
            <span className="text-[11px] text-slate-500">Export Reports Anytime</span>
          </div>
        </div>

        {/* Testimonials Header */}
        <div className="text-center max-w-2xl mx-auto my-12">
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
            Trusted By Clinical & Retail Teams
          </h3>
          <p className="text-slate-500 text-xs sm:text-sm mt-2">
            See how modern pharmacies keep their drug supplies safe, fresh, and fully stocked.
          </p>
        </div>

        {/* Testimonial Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <div key={idx} className="glass-card rounded-3xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 italic leading-relaxed mb-6">
                  "{t.quote}"
                </p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold text-xs flex items-center justify-center shadow-soft-sm">
                  {t.avatar}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">{t.name}</h4>
                  <p className="text-[11px] text-slate-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
