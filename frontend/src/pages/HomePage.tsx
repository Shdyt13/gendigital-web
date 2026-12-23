import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Cloud,
  Code2,
  Cpu,
  Eye,
  GitBranch,
  Layers,
  Minus,
  Plus,
  Terminal,
} from 'lucide-react';
import { usePublicProjects } from '@/lib/queries';
import { useI18n } from '@/lib/i18n';
import { DURATION, EASE_OUT, STAGGER_STEP } from '@/lib/motion';
import {
  getLocalizedProjectSummary,
  isGithubUrl,
  isOfficialProduct,
  isPrototypeProject,
} from '@/lib/projectCatalog';
import { cn } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PixelMark } from '@/components/ui/PixelMark';
import { SectionDivider } from '@/components/ui/SectionDivider';
import { ProjectVisual } from '@/components/ui/ProjectVisualPlaceholder';
import { ProjectCardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState, ErrorState } from '@/components/ui/StateBlocks';
import { ServiceIllustration, type ServiceIllustrationKind } from '@/components/ui/ServiceIllustrations';
import { ContactSection } from '@/components/sections/ContactSection';

const GendigitalCanvas3D = lazy(() => import('@/components/sections/GendigitalCanvas3D'));

export function HomePage() {
  const { locale, t } = useI18n();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const projectsQuery = usePublicProjects();

  const coreTechnologies = [
    { name: t('Web & Aplikasi', 'Web & Apps'), icon: Code2 },
    { name: 'AI & Computer Vision', icon: Eye },
    { name: t('Cloud & Backend', 'Cloud & Backend'), icon: Cloud },
    { name: t('Otomasi Sistem', 'Automation'), icon: Cpu },
    { name: t('Data & API', 'Data & API'), icon: Terminal },
  ];

  const services: Array<{
    kind: ServiceIllustrationKind;
    icon: typeof Layers;
    title: string;
    desc: string;
  }> = [
    {
      kind: 'web',
      icon: Layers,
      title: 'Web & App',
      desc: t(
        'Website profil, sistem kasir (POS), inventaris, dan aplikasi bisnis yang ringan serta cepat di semua perangkat.',
        'Company websites, POS, inventory, and business web apps built for speed and daily clarity.',
      ),
    },
    {
      kind: 'ai',
      icon: Eye,
      title: 'AI & CV',
      desc: t(
        'Deteksi objek berbasis kamera (Computer Vision) untuk pencatatan stok gudang dan inspeksi otomatis.',
        'Applied Computer Vision and smart-camera pipelines for automated stock logging and inspection.',
      ),
    },
    {
      kind: 'cloud',
      icon: Cloud,
      title: t('Cloud & Backend', 'Cloud & Backend'),
      desc: t(
        'Arsitektur server modern dan infrastruktur cloud berperforma tinggi dengan biaya operasional yang efisien.',
        'Modern server architectures and high-performance cloud infrastructure built for reliability and lean operating cost.',
      ),
    },
    {
      kind: 'automation',
      icon: Bot,
      title: t('Otomasi', 'Automation'),
      desc: t(
        'Bot Telegram/WhatsApp, rekap pesanan otomatis, pembuatan invoice, dan integrasi API lintas sistem.',
        'Telegram/WhatsApp bots, automated order recaps, invoicing, and cross-platform API workflows.',
      ),
    },
  ];

  const faqs = [
    {
      q: t(
        'Layanan apa saja yang bisa dikerjakan oleh Gendigital.id?',
        'What types of projects does Gendigital.id build?',
      ),
      a: t(
        'Kami mengerjakan pengembangan website & aplikasi bisnis (POS, inventaris, portal reservasi), sistem AI/Computer Vision untuk operasional, arsitektur cloud & backend, serta otomasi bot Telegram/WhatsApp.',
        'We build web and business applications (POS, inventory, booking portals), applied AI/Computer Vision systems, scalable cloud & backend architectures, and Telegram/WhatsApp workflow automation.',
      ),
    },
    {
      q: t(
        'Apakah layanan Gendigital.id cocok untuk UMKM atau bisnis rintisan?',
        'Are your services suitable for SMEs and growing businesses?',
      ),
      a: t(
        'Ya. Kami merancang arsitektur aplikasi yang hemat biaya operasional agar UMKM dan pemilik usaha bisa mulai bertransformasi digital tanpa beban biaya server yang mahal.',
        'Yes. We architect lean, cost-efficient systems so SMEs and startups can digitalize operations without heavy monthly server bills.',
      ),
    },
    {
      q: t(
        'Bagaimana cara memantau progres pengembangan proyek saya?',
        'How can I track my project development progress?',
      ),
      a: t(
        'Setiap proyek berjalan memiliki tahapan milestone yang jelas dan laporan progres berkala langsung bersama tim teknis kami hingga serah terima.',
        'Every active project includes clear development milestones and regular progress updates directly with our engineering team through delivery.',
      ),
    },
    {
      q: t(
        'Bagaimana alur memulai konsultasi dengan tim Gendigital.id?',
        'How do I start a consultation with Gendigital.id?',
      ),
      a: t(
        'Anda cukup mengisi formulir singkat di bagian bawah halaman ini atau langsung mengirim pesan ke Telegram resmi kami di @gendigital_id. Konsultasi awal gratis tanpa komitmen.',
        'Simply submit the short form below or message us directly on Telegram at @gendigital_id. Initial consultations are free with no obligation.',
      ),
    },
  ];

  // Beranda hanya menampilkan proyek utama (Produk Resmi Gendigital.id)
  const featuredProjects = (projectsQuery.data ?? []).filter((p) => isOfficialProduct(p.slug));
  const homeProjects =
    featuredProjects.length > 0 ? featuredProjects : (projectsQuery.data ?? []).slice(0, 2);

  // Bento grid asimetris 1 baris untuk proyek utama: (7+5)
  const getBentoSpan = (idx: number) => {
    return idx % 2 === 0 ? 'md:col-span-7' : 'md:col-span-5';
  };

  return (
    <>
      {/* 1. HERO SECTION — 1 layar penuh di desktop, lebar max-w-7xl */}
      <section className="overflow-hidden lg:min-h-[calc(100svh-4.5rem)] flex flex-col justify-center">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Kiri: Perkenalan Gendigital.id & CTA utama */}
            <div className="lg:col-span-7 order-2 lg:order-1 text-center lg:text-left">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#1E6BFF]/25 bg-[#1E6BFF]/8 text-xs font-semibold text-(--brand-royal)">
                <PixelMark mode="light" className="w-3 h-3" />
                {t('Partner Solusi Aplikasi & Teknologi Digital', 'Digital Solutions & Technology Partner')}
              </span>

              <h1 className="mt-4 sm:mt-5 font-display text-3xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.08] tracking-[-0.035em] text-(--brand-navy)">
                Gendigital<span className="text-(--brand-royal)">.id</span>
              </h1>

              <p className="mt-4 mx-auto lg:mx-0 text-sm sm:text-base lg:text-lg leading-relaxed text-(--text-secondary) max-w-[54ch]">
                {t(
                  'Solusi aplikasi digital yang cepat, ringkas, dan terukur untuk membantu UMKM, pemilik bisnis, dan tim operasional bertumbuh melalui Web, AI/Computer Vision, serta Otomasi Sistem.',
                  'Fast, practical digital applications helping SMEs, business owners, and operations teams scale through Web Apps, AI/Computer Vision, and System Automation.',
                )}
              </p>

              <div className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <Link
                  to="/projects"
                  className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-(--brand-royal) text-white text-sm font-semibold hover:bg-(--brand-royal-hover) transition-colors"
                >
                  {t('Portofolio', 'Portfolio')}
                </Link>
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center px-6 py-2.5 rounded-full border border-[#1E6BFF]/35 bg-(--bg-surface) text-(--brand-navy) text-sm font-semibold hover:border-(--brand-royal) hover:text-(--brand-royal) transition-colors"
                >
                  {t('Mulai Proyek', 'Start a Project')}
                </a>
              </div>

              {/* Teknologi Utama — Chip taktil adaptif terang & gelap */}
              <div className="mt-8">
                <div
                  aria-hidden="true"
                  className="h-px w-full bg-linear-to-r from-[#1E6BFF]/55 via-[#42B0FF]/30 to-transparent dark:from-[#00A8FF]/55 dark:via-[#1E6BFF]/30 dark:to-transparent mb-5"
                />
                <div className="flex items-center justify-center lg:justify-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-xs bg-(--brand-royal)" aria-hidden="true" />
                  <p className="font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-(--text-muted)">
                    {t('TEKNOLOGI UTAMA', 'CORE TECHNOLOGIES')}
                  </p>
                </div>
                <div className="mt-3.5 flex flex-wrap items-center justify-center lg:justify-start gap-2 sm:gap-2.5">
                  {coreTechnologies.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <motion.span
                        key={item.name}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          transition: {
                            duration: DURATION.base,
                            delay: idx * STAGGER_STEP,
                            ease: EASE_OUT,
                          },
                        }}
                        className="group inline-flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border border-[#1E6BFF]/20 dark:border-[#42B0FF]/20 bg-(--bg-surface)/95 shadow-[0_2px_8px_rgba(11,24,68,0.06)] dark:shadow-[0_2px_10px_rgba(2,6,23,0.45)] text-xs font-semibold text-(--brand-navy) hover:border-(--brand-royal) hover:-translate-y-0.5 transition-all duration-200 ease-out"
                      >
                        <span className="w-6 h-6 rounded-lg bg-[#1E6BFF]/10 dark:bg-[#00A8FF]/15 flex items-center justify-center text-(--brand-royal) shrink-0">
                          <Icon className="w-3.5 h-3.5" strokeWidth={1.85} />
                        </span>
                        <span className="whitespace-nowrap">{item.name}</span>
                      </motion.span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Kanan: Logo Inisial 3D Resmi Gendigital.id (Agak Lebih Besar, Adaptif Tema Terang/Gelap) */}
            <div className="lg:col-span-5 order-1 lg:order-2 flex items-center justify-center">
              <div className="w-full max-w-82.5 sm:max-w-97.5 lg:max-w-115 h-70 sm:h-85 lg:h-105 relative">
                <Suspense fallback={null}>
                  <GendigitalCanvas3D />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SectionDivider index="01" label={t('Proyek Utama', 'Featured Products')} />
      <section className="py-10 sm:py-12 lg:py-8 lg:min-h-[calc(100svh-4.5rem)] flex flex-col justify-center">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-(--brand-navy)">
              {t('Proyek Utama', 'Featured Products')}
            </h2>
            <div className="mt-2 mx-auto w-14 h-0.5 bg-(--brand-royal)" />
            <p className="mt-3 text-sm text-(--text-secondary)">
              {t(
                'Produk resmi Gendigital.id yang dirancang untuk operasional UMKM. Lihat seluruh studi kasus lengkap di halaman Portofolio.',
                'Official Gendigital.id products built for SME operations. Explore all case studies on the Portfolio page.',
              )}
            </p>
          </div>

          <div className="mt-6">
            {projectsQuery.isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-7">
                  <ProjectCardSkeleton />
                </div>
                <div className="md:col-span-5">
                  <ProjectCardSkeleton />
                </div>
              </div>
            ) : projectsQuery.isError ? (
              <ErrorState
                title={t('Tidak dapat memuat portofolio', 'Unable to load portfolio')}
                onRetry={() => projectsQuery.refetch()}
              />
            ) : homeProjects.length === 0 ? (
              <EmptyState
                title={t('Belum ada proyek utama', 'No featured projects yet')}
                description={t(
                  'Tambahkan proyek melalui CMS Admin untuk menampilkannya di sini.',
                  'Add projects from the CMS Admin panel to display them here.',
                )}
              />
            ) : (
              <LayoutGroup>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  <AnimatePresence mode="popLayout">
                    {homeProjects.map((project, idx) => {
                      const official = isOfficialProduct(project.slug);
                      const prototype = isPrototypeProject(project);
                      const summary = getLocalizedProjectSummary(project, locale);
                      const repoLabel = isGithubUrl(project.demo_url)
                        ? t('Lihat Repository', 'View Repository')
                        : t('Lihat Demo', 'View Demo');

                      return (
                        <motion.article
                          key={project.id}
                          layout="position"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            transition: {
                              duration: DURATION.base,
                              delay: Math.min(idx, 6) * STAGGER_STEP,
                              ease: EASE_OUT,
                            },
                          }}
                          exit={{ opacity: 0, y: -6, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
                          className={cn(
                            'group card-elevated-interactive p-5 flex flex-col justify-between gap-3.5',
                            getBentoSpan(idx),
                          )}
                        >
                          <div className="space-y-3">
                            <Link to={`/projects/${project.slug}`} viewTransition className="block">
                              <ProjectVisual project={project} compact />
                            </Link>

                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <StatusBadge status={project.status} />
                                {official ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border border-[#1E6BFF]/30 bg-[#1E6BFF]/10 font-mono text-[10px] font-semibold text-(--brand-royal)">
                                    {t('Produk Resmi', 'Official Product')}
                                  </span>
                                ) : prototype ? (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-sm border border-(--status-planned-border) bg-(--status-planned-bg) font-mono text-[10px] font-semibold text-(--status-planned-fg)">
                                    {t('Prototipe', 'Prototype')}
                                  </span>
                                ) : null}
                              </div>
                              <span className="font-mono text-[11px] text-(--text-muted)">
                                {project.category}
                              </span>
                            </div>

                            <div>
                              <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-(--brand-navy)">
                                <Link
                                  to={`/projects/${project.slug}`}
                                  viewTransition
                                  className="inline-flex items-center gap-1.5 hover:text-(--brand-royal) transition-colors"
                                >
                                  <span>{project.title}</span>
                                  <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-(--brand-royal)" />
                                </Link>
                              </h3>
                              <p className="mt-1.5 text-sm leading-relaxed text-(--text-secondary) line-clamp-3">
                                {summary}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-3 pt-3 border-t border-(--border-subtle)">
                            <div className="flex flex-wrap gap-1.5">
                              {project.tech_stack.map((tech) => (
                                <span
                                  key={tech}
                                  className="font-mono text-[11px] px-2 py-0.5 rounded-sm bg-(--bg-surface-muted) text-(--text-secondary)"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              <Link
                                to={`/projects/${project.slug}`}
                                viewTransition
                                className="inline-flex items-center gap-1 text-xs font-semibold text-(--brand-navy) hover:text-(--brand-royal) transition-colors"
                              >
                                {t('Lihat Detail', 'View Details')}
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </Link>

                              {project.demo_url ? (
                                <a
                                  href={project.demo_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-(--border-strong) bg-(--bg-surface) text-xs font-semibold text-(--brand-navy) hover:border-(--brand-royal) hover:text-(--brand-royal) transition-colors"
                                >
                                  <GitBranch className="w-3.5 h-3.5" strokeWidth={1.75} />
                                  {repoLabel}
                                </a>
                              ) : null}
                            </div>
                          </div>
                        </motion.article>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </LayoutGroup>
            )}
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-(--brand-royal) text-white text-xs sm:text-sm font-semibold hover:bg-(--brand-royal-hover) transition-colors"
            >
              {t('Lihat seluruh portofolio', 'View all projects')}
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </section>

      <SectionDivider index="02" label={t('Layanan', 'Services')} />

      {/* 4. LAYANAN KAMI — 1 layar penuh terpusat di desktop */}
      <section className="py-12 sm:py-16 lg:py-10 lg:min-h-[calc(100svh-4.5rem)] flex flex-col justify-center">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-(--brand-navy)">
              {t('Layanan Kami', 'Our Services')}
            </h2>
            <div className="mt-2.5 mx-auto w-14 h-0.5 bg-(--brand-royal)" />
            <p className="mt-3 text-sm text-(--text-secondary)">
              {t(
                'Solusi teknologi menyeluruh yang dirancang untuk operasional harian yang cepat, aman, dan terukur.',
                'End-to-end technology solutions built for fast, reliable, and measurable daily operations.',
              )}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
            {services.map((svc, idx) => {
              const Icon = svc.icon;
              return (
                <motion.article
                  key={svc.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: DURATION.slow,
                      delay: idx * STAGGER_STEP,
                      ease: EASE_OUT,
                    },
                  }}
                  viewport={{ once: true, amount: 0.15 }}
                  className="group relative overflow-hidden card-elevated-interactive p-5 sm:p-6 flex flex-col justify-between"
                >
                  {/* Aksen gelombang halus di sudut kanan bawah (adaptif terang & gelap) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-10 -bottom-10 w-36 h-36 rounded-full bg-[#1E6BFF]/10 dark:bg-[#00A8FF]/14 blur-xl transition-opacity duration-300 group-hover:opacity-100 opacity-75"
                  />

                  <div className="relative z-10">
                    {/* Ilustrasi 3D isometric adaptif terang & gelap */}
                    <div className="h-32 sm:h-36 flex items-center justify-center mb-4 transition-transform duration-300 group-hover:-translate-y-1">
                      <ServiceIllustration kind={svc.kind} />
                    </div>

                    {/* Badge ikon */}
                    <div className="w-10 h-10 rounded-xl border border-[#1E6BFF]/25 bg-[#1E6BFF]/10 flex items-center justify-center text-(--brand-royal)">
                      <Icon className="w-5 h-5" strokeWidth={1.75} />
                    </div>

                    {/* Judul & deskripsi */}
                    <h3 className="mt-4 font-display text-lg font-extrabold tracking-[-0.02em] text-(--brand-navy)">
                      {svc.title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-(--text-secondary)">
                      {svc.desc}
                    </p>
                  </div>

                  {/* Tombol panah bulat menuju konsultasi */}
                  <div className="relative z-10 mt-6 pt-1">
                    <a
                      href="#contact"
                      aria-label={t(`Konsultasi layanan ${svc.title}`, `Consult about ${svc.title}`)}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-(--brand-royal) text-white hover:bg-(--brand-royal-hover) transition-transform duration-200 ease-out group-hover:translate-x-0.5"
                    >
                      <ArrowRight className="w-4 h-4" strokeWidth={2} />
                    </a>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      <SectionDivider index="03" label="FAQ" />

      {/* 5. FAQ — 1 layar penuh terpusat di desktop */}
      <section className="py-12 sm:py-16 lg:py-10 lg:min-h-[calc(100svh-4.5rem)] flex flex-col justify-center">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4">
              <h2 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-(--brand-navy)">
                FAQ
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-(--text-secondary)">
                {t(
                  'Pertanyaan umum seputar layanan, estimasi kerja, dan alur kolaborasi bersama tim Gendigital.id.',
                  'Common questions about our services, workflow, and collaborating with Gendigital.id.',
                )}
              </p>
            </div>

            <div className="lg:col-span-8 space-y-2.5">
              {faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="card-elevated overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-sm font-semibold text-(--brand-navy) hover:bg-(--bg-surface-muted)/60 transition-colors cursor-pointer"
                    >
                      <span>{item.q}</span>
                      {isOpen ? (
                        <Minus className="w-4 h-4 shrink-0 text-(--brand-royal)" />
                      ) : (
                        <Plus className="w-4 h-4 shrink-0 text-(--text-muted)" />
                      )}
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{
                            height: 'auto',
                            opacity: 1,
                            transition: { duration: DURATION.base, ease: EASE_OUT },
                          }}
                          exit={{
                            height: 0,
                            opacity: 0,
                            transition: { duration: DURATION.fast, ease: EASE_OUT },
                          }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-4 text-sm leading-relaxed text-(--text-secondary)">
                            {item.a}
                          </p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <SectionDivider index="04" label={t('Kontak', 'Contact')} />

      {/* 7. CTA SECTION + FORMULIR KONTAK TELEGRAM (@gendigital_id) */}
      <ContactSection />
    </>
  );
}
