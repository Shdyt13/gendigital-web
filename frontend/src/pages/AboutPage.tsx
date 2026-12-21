import { lazy, Suspense } from 'react';
import { ArrowUpRight, Send } from 'lucide-react';
import { BRAND } from '@/lib/constants';
import { useI18n } from '@/lib/i18n';
import { PixelMark } from '@/components/ui/PixelMark';

const GendigitalCanvas3D = lazy(() => import('@/components/sections/GendigitalCanvas3D'));

export function AboutPage() {
  const { t } = useI18n();

  const principles = [
    {
      code: '01',
      title: t('Lugas & Mudah Dipahami', 'Clear & Practical'),
      desc: t(
        'Kami menghindari jargon teknis yang membingungkan saat berdiskusi dengan pelaku UMKM dan pemilik bisnis. Fokus kami pada alur kerja nyata di lapangan.',
        'We avoid unnecessary technical jargon when working with SMEs and business owners, staying focused on real operational workflows.',
      ),
    },
    {
      code: '02',
      title: t('Tiga Pendiri, Satu Standar Presisi', 'Three Founders, One Standard'),
      desc: t(
        'Tiga kotak piksel di kanan atas logo Gendigital.id melambangkan tiga pendiri yang bersinergi membangun solusi digital terarah dan bertumbuh dari bawah ke atas.',
        'The three ascending pixel squares in the Gendigital.id mark represent our three founders building purposeful digital solutions together.',
      ),
    },
    {
      code: '03',
      title: t('Efisien & Tahan Lama', 'Lean & Built to Last'),
      desc: t(
        'Memanfaatkan arsitektur modern seperti Rust, React, dan Cloudflare Edge agar biaya operasional sistem klien tetap hemat dengan performa cepat.',
        'Built on modern Rust, React, and Cloudflare Edge infrastructure to keep running costs low while delivering fast, reliable performance.',
      ),
    },
  ];

  return (
    <section>
      <div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2.5">
                <PixelMark mode="light" />
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-(--text-muted)">
                  {t('TENTANG GENDIGITAL.ID', 'ABOUT GENDIGITAL.ID')}
                </span>
              </div>
              <h1 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-(--brand-navy)">
                {t(
                  'Fondasi teknologi yang kokoh untuk pertumbuhan bisnis Indonesia.',
                  'A solid technology foundation for growing Indonesian businesses.',
                )}
              </h1>
              <p className="mt-5 text-base leading-relaxed text-(--text-secondary) max-w-[64ch]">
                <strong className="font-semibold text-(--text-primary)">Gendigital.id</strong>{' '}
                {t(
                  'hadir sebagai mitra teknologi bagi UMKM, pemilik bisnis skala rintisan hingga berkembang, serta masyarakat umum yang membutuhkan aplikasi digital modern, ringkas, dan mudah diakses.',
                  'partners with SMEs, emerging business owners, and teams who need modern, concise, and accessible digital applications.',
                )}
              </p>
              <div className="mt-7">
                <a
                  href={BRAND.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-(--brand-royal) text-white text-sm font-medium hover:bg-(--brand-royal-hover) transition-colors"
                >
                  <Send className="w-4 h-4" strokeWidth={1.75} />
                  {t(
                    `Diskusi Langsung di Telegram (${BRAND.telegramHandle})`,
                    `Chat Directly on Telegram (${BRAND.telegramHandle})`,
                  )}
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="w-full max-w-82.5 sm:max-w-97.5 lg:max-w-115 h-70 sm:h-85 lg:h-105 relative">
                <Suspense fallback={null}>
                  <GendigitalCanvas3D />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Prinsip Kerja */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-(--text-muted)">
          {t('PRINSIP KERJA', 'WORKING PRINCIPLES')}
        </span>
        <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-(--brand-navy)">
          {t('Minimalis, presisi, dan berorientasi hasil.', 'Minimal, precise, and outcome-driven.')}
        </h2>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 card-elevated overflow-hidden">
          {principles.map((item, idx) => (
            <div
              key={item.code}
              className={
                idx < 2
                  ? 'p-6 sm:p-7 border-b md:border-b-0 md:border-r border-(--border-subtle)'
                  : 'p-6 sm:p-7'
              }
            >
              <span className="font-mono text-xs font-semibold text-(--brand-royal)">
                {item.code}
              </span>
              <h3 className="mt-2 font-display text-lg font-bold tracking-[-0.02em] text-(--brand-navy)">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-(--text-secondary)">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
