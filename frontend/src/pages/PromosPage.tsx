import { ArrowUpRight, Calendar, Send } from 'lucide-react';
import { useActivePromos } from '@/lib/queries';
import { useI18n } from '@/lib/i18n';
import { BRAND } from '@/lib/constants';
import { formatDateId } from '@/lib/utils';
import { PixelMark } from '@/components/ui/PixelMark';
import { EmptyState, ErrorState } from '@/components/ui/StateBlocks';

export function PromosPage() {
  const { t } = useI18n();
  const promosQuery = useActivePromos();

  return (
    <section>
      <div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-4">
          <div className="flex items-center gap-2.5">
            <PixelMark mode="light" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-(--text-muted)">
              {t('PENAWARAN AKTIF', 'ACTIVE OFFERS')}
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-(--brand-navy)">
            {t('Promo & Program Khusus Gendigital.id', 'Gendigital.id Promos & Programs')}
          </h1>
          <p className="mt-3 text-base text-(--text-secondary) max-w-[64ch] leading-relaxed">
            {t(
              'Program dukungan digitalisasi dan penawaran khusus yang sedang berlaku untuk UMKM, pemilik usaha, dan kolaborasi proyek baru.',
              'Ongoing digitalization programs and special offers available for SMEs, business owners, and new project collaborations.',
            )}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {promosQuery.isLoading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-48 rounded-lg border border-(--border-subtle) bg-(--bg-surface-muted)" />
          </div>
        ) : promosQuery.isError ? (
          <ErrorState
            title="Gagal memuat daftar promo"
            onRetry={() => promosQuery.refetch()}
          />
        ) : !promosQuery.data || promosQuery.data.length === 0 ? (
          <EmptyState
            title="Belum ada promo aktif saat ini"
            description="Anda tetap dapat berkonsultasi langsung bersama tim Gendigital.id melalui Telegram resmi kami."
            action={
              <a
                href={BRAND.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-(--brand-royal) text-white text-xs font-medium hover:bg-(--brand-royal-hover) transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                Hubungi {BRAND.telegramHandle}
              </a>
            }
          />
        ) : (
          <div className="space-y-6">
            {promosQuery.data.map((promo) => (
              <article
                key={promo.id}
                className="card-elevated overflow-hidden grid grid-cols-1 md:grid-cols-12"
              >
                {promo.banner_url ? (
                  <div className="md:col-span-5 bg-(--bg-ink)">
                    <img
                      src={promo.banner_url}
                      alt={promo.title}
                      className="w-full h-full object-cover min-h-50"
                    />
                  </div>
                ) : null}

                <div
                  className={
                    promo.banner_url
                      ? 'md:col-span-7 p-6 sm:p-8 flex flex-col justify-between'
                      : 'md:col-span-12 p-6 sm:p-8 flex flex-col justify-between'
                  }
                >
                  <div>
                    <div className="inline-flex items-center gap-2 font-mono-tabular text-xs text-(--text-muted)">
                      <Calendar className="w-3.5 h-3.5 text-(--brand-royal)" strokeWidth={1.75} />
                      <span>
                        Berlaku {formatDateId(promo.start_date)} — œ {formatDateId(promo.end_date)}
                      </span>
                    </div>
                    <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-(--brand-navy)">
                      {promo.title}
                    </h2>
                    <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-(--text-secondary) max-w-[64ch]">
                      {promo.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-(--border-subtle) flex items-center justify-between gap-4">
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-(--status-completed-fg)">
                      ●  PROGRAM AKTIF
                    </span>
                    <a
                      href={promo.cta_link || BRAND.telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-(--brand-royal) text-white text-xs font-medium hover:bg-(--brand-royal-hover) transition-colors"
                    >
                      Klaim via Telegram
                      <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
