import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Check, Loader2, Send } from 'lucide-react';
import { api } from '@/lib/api';
import { BRAND, buildTelegramDeepLink } from '@/lib/constants';
import { useI18n } from '@/lib/i18n';
import { validateContactInput } from '@/lib/validation';
import { PixelMark } from '@/components/ui/PixelMark';

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

export function ContactSection() {
  const { locale, t } = useI18n();

  const serviceOptions = [
    t('Pengembangan Web & Aplikasi Bisnis', 'Web & Business Application Development'),
    'AI & Computer Vision',
    t('Otomasi Sistem & Bot Operasional', 'System Automation & Operational Bots'),
    t('Konsultasi Digitalisasi UMKM', 'SME Digitalization Consultation'),
  ];

  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [service, setService] = useState(serviceOptions[0]);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<SubmitState>('idle');
  const [feedback, setFeedback] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [telegramUrl, setTelegramUrl] = useState<string>(BRAND.telegramUrl);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback('');

    const check = validateContactInput({ name, contact, message }, locale);
    if (!check.valid) {
      setFieldErrors(check.fieldErrors);
      setStatus('error');
      return;
    }

    setFieldErrors({});
    setStatus('submitting');

    const fallbackLink = buildTelegramDeepLink({ name, contact, service, message });

    try {
      const res = await api.submitContact({
        name: name.trim(),
        contact: contact.trim(),
        service,
        message: message.trim(),
      });
      setTelegramUrl(res.telegram_url || fallbackLink);
      setFeedback(res.message);
      setStatus('success');
      window.open(res.telegram_url || fallbackLink, '_blank', 'noopener,noreferrer');
    } catch {
      setTelegramUrl(fallbackLink);
      setFeedback(
        t(
          'Ringkasan pesan telah disiapkan. Klik tombol Telegram di bawah untuk langsung mengirim ke tim Gendigital.id.',
          'Your project summary is ready. Click the Telegram button below to send it directly to the Gendigital.id team.',
        ),
      );
      setStatus('success');
      window.open(fallbackLink, '_blank', 'noopener,noreferrer');
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-18 py-12 sm:py-16 lg:py-10 lg:min-h-[calc(100svh-4.5rem)] flex flex-col justify-center"
    >
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <PixelMark mode="light" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-(--text-muted)">
                {t('MULAI DISKUSI PROYEK', 'START A PROJECT')}
              </span>
            </div>

            <h2
              id="contact-heading"
              className="mt-4 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-(--brand-navy)"
            >
              {t('Ceritakan kebutuhan sistem bisnis Anda.', 'Tell us what your business needs to build.')}
            </h2>

            <p className="mt-4 text-[15px] leading-relaxed text-(--text-secondary) max-w-[60ch]">
              {t(
                'Isi ringkasan singkat di samping atau langsung hubungi kami melalui Telegram resmi Gendigital.id. Kami membalas dengan estimasi teknis dan langkah kerja yang jelas, tanpa istilah berbelit.',
                'Fill out the short brief or reach us directly on our official Gendigital.id Telegram. We reply with clear technical scope and practical next steps.',
              )}
            </p>

            <div className="mt-8 card-elevated p-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-(--text-muted)">
                {t('SALURAN KONTAK UTAMA', 'PRIMARY CONTACT CHANNEL')}
              </p>
              <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-display text-base font-bold text-(--text-primary)">
                    {t('Telegram Resmi Gendigital.id', 'Official Gendigital.id Telegram')}
                  </p>
                  <p className="font-mono text-xs text-(--text-muted) mt-0.5">
                    {BRAND.telegramUrl}
                  </p>
                </div>
                <a
                  href={BRAND.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-(--bg-ink) text-white text-xs font-medium hover:bg-(--brand-navy) transition-colors shrink-0"
                >
                  <Send className="w-3.5 h-3.5 text-(--brand-cyan-dark)" strokeWidth={1.75} />
                  {t('Buka Telegram', 'Open Telegram')}
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="card-elevated p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-(--text-primary) mb-1.5"
                  >
                    {t('Nama / Nama Usaha', 'Name / Business Name')}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: '' }));
                    }}
                    aria-invalid={Boolean(fieldErrors.name)}
                    placeholder={t('Contoh: Budi —  Toko Sumber Makmur', 'e.g. Budi —  Sumber Makmur Retail')}
                    className="w-full px-3.5 py-2.5 rounded-md border border-(--border-subtle) bg-(--bg-canvas) text-sm text-(--text-primary) placeholder:text-(--text-muted) focus:border-(--brand-royal) focus:outline-none transition-colors"
                  />
                  {fieldErrors.name ? (
                    <p className="mt-1 text-[11px] text-(--status-danger-fg)">{fieldErrors.name}</p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="contact-channel"
                    className="block text-xs font-medium text-(--text-primary) mb-1.5"
                  >
                    {t('Username Telegram / WhatsApp / Email', 'Telegram / WhatsApp / Email')}
                  </label>
                  <input
                    id="contact-channel"
                    type="text"
                    required
                    minLength={3}
                    value={contact}
                    onChange={(e) => {
                      setContact(e.target.value);
                      if (fieldErrors.contact) setFieldErrors((prev) => ({ ...prev, contact: '' }));
                    }}
                    aria-invalid={Boolean(fieldErrors.contact)}
                    placeholder={t('@username atau 0812xxxx', '@username or email')}
                    className="w-full px-3.5 py-2.5 rounded-md border border-(--border-subtle) bg-(--bg-canvas) text-sm text-(--text-primary) placeholder:text-(--text-muted) focus:border-(--brand-royal) focus:outline-none transition-colors"
                  />
                  {fieldErrors.contact ? (
                    <p className="mt-1 text-[11px] text-(--status-danger-fg)">{fieldErrors.contact}</p>
                  ) : null}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-service"
                  className="block text-xs font-medium text-(--text-primary) mb-1.5"
                >
                  {t('Kebutuhan Proyek', 'Project Scope')}
                </label>
                <select
                  id="contact-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border border-(--border-subtle) bg-(--bg-canvas) text-sm text-(--text-primary) focus:border-(--brand-royal) focus:outline-none transition-colors"
                >
                  {serviceOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-(--text-primary) mb-1.5"
                >
                  {t('Ringkasan Masalah atau Target Sistem', 'Problem Summary or Target System')}
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={5}
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (fieldErrors.message) setFieldErrors((prev) => ({ ...prev, message: '' }));
                  }}
                  aria-invalid={Boolean(fieldErrors.message)}
                  placeholder={t(
                    'Ceritakan alur kerja saat ini, kendala utama, dan target waktu jika ada.',
                    'Share your current workflow, main bottlenecks, and target timeline if any.',
                  )}
                  className="w-full px-3.5 py-2.5 rounded-md border border-(--border-subtle) bg-(--bg-canvas) text-sm text-(--text-primary) placeholder:text-(--text-muted) focus:border-(--brand-royal) focus:outline-none transition-colors resize-y"
                />
                {fieldErrors.message ? (
                  <p className="mt-1 text-[11px] text-(--status-danger-fg)">{fieldErrors.message}</p>
                ) : null}
              </div>

              <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-xs text-(--text-muted)">
                  {t('Formulir ini langsung membuka chat terformat ke', 'This form opens a pre-formatted chat directly to')}{' '}
                  <span className="font-mono text-(--text-primary)">
                    {BRAND.telegramHandle}
                  </span>
                  .
                </p>

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="inline-flex items-center justify-center gap-2 min-w-49 px-5 py-2.5 rounded-md bg-(--brand-royal) text-white text-sm font-medium hover:bg-(--brand-royal-hover) disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {status === 'submitting' ? (
                      <motion.span
                        key="loading"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                        className="inline-flex items-center gap-2"
                      >
                        <Loader2 className="w-4 h-4 animate-spin" />
                        {t('Menyiapkan...', 'Preparing...')}
                      </motion.span>
                    ) : status === 'success' ? (
                      <motion.span
                        key="success"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                        className="inline-flex items-center gap-2"
                      >
                        <Check className="w-4 h-4" />
                        {t('Lanjut ke Telegram', 'Continue on Telegram')}
                      </motion.span>
                    ) : (
                      <motion.span
                        key="idle"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                        className="inline-flex items-center gap-2"
                      >
                        <Send className="w-4 h-4" strokeWidth={1.75} />
                        {t('Kirim via Telegram', 'Send via Telegram')}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>

              <AnimatePresence>
                {feedback ? (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                    className="mt-5 p-4 rounded-md border border-(--status-completed-border) bg-(--status-completed-bg) flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <p className="text-xs leading-relaxed text-(--status-completed-fg)">
                      {feedback}
                    </p>
                    <a
                      href={telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--brand-royal) hover:underline shrink-0"
                    >
                      {t('Buka Chat Telegram', 'Open Telegram Chat')}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
