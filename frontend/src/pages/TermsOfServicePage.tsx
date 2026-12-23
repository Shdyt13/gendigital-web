import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { BRAND } from '@/lib/constants';
import { PixelMark } from '@/components/ui/PixelMark';

interface LegalSection {
  id: string;
  number: string;
  title: string;
  paragraphs?: string[];
  bullets?: Array<{ label?: string; text: string }>;
}

export function TermsOfServicePage() {
  const { locale, t } = useI18n();

  const sections: LegalSection[] =
    locale === 'en'
      ? [
          {
            id: 'about',
            number: '01',
            title: 'About Us & Scope of Services',
            paragraphs: [
              'Gendigital.id (Solusi Aplikasi Digital) is a software development and digital solutions provider managed by [Legal Entity / Gendigital.id Management Team], open to individuals, students, SMEs/businesses, communities, as well as public and private institutions.',
              'This Site serves as an official company profile, portfolio catalog, development roadmap overview, promotional announcement hub, and initial consultation gateway.',
            ],
          },
          {
            id: 'portfolio',
            number: '02',
            title: 'Portfolio, Prototypes, and Promos',
            bullets: [
              {
                label: 'Project Status:',
                text: 'Each project in the portfolio is categorized clearly—distinguishing official Gendigital.id products (such as HPP & Pricing Smart and Smart Inventory Management), technical capability showcases, and prototype projects (such as Benan Island Resort Booking). Demonstrations or prototypes do not represent full production commitments or final feature availability without further agreement.',
              },
              {
                label: 'Roadmap:',
                text: 'Feature or project plans are indicative development roadmaps and may change at any time without prior notice.',
              },
              {
                label: 'Promos & Offers:',
                text: 'Promotions displayed on the Site are valid only during their stated active period, subject to program-specific terms, and may be updated or ended at any time.',
              },
            ],
          },
          {
            id: 'consultation',
            number: '03',
            title: 'Initial Consultation & Project Agreements',
            bullets: [
              {
                text: 'Initial discussions or consultations (including free system consultation via our official Telegram https://t.me/gendigital_id or other channels) are exploratory and do not form a legally binding service contract.',
              },
              {
                text: 'Scope of work, schedule, pricing, technical support, maintenance, intellectual property rights over deliverables, and Service Level Agreements (SLA) only take effect once formalized in a written agreement (Contract / Work Order / official invoice) approved by both parties.',
              },
            ],
          },
          {
            id: 'products',
            number: '04',
            title: 'Separate Products & Applications',
            paragraphs: [
              'If you use standalone applications, Progressive Web Apps (PWAs), or separate software released by Gendigital.id (such as HPP & Pricing Smart or Smart Inventory Management), such usage may be subject to additional license terms, including device license activation requirements where applicable.',
            ],
          },
          {
            id: 'ip',
            number: '05',
            title: 'Intellectual Property Rights',
            bullets: [
              {
                text: 'All visual materials, the Gendigital.id logo, interface design, layout, text, banners, and documentation displayed on this Site are owned by Gendigital.id or used under valid license.',
              },
              {
                text: 'You may not copy, modify, redistribute, or reuse Gendigital.id brand assets for commercial purposes or impersonation without written permission.',
              },
              {
                text: 'Public source code linked to external GitHub repositories is governed by the respective software license in each repository.',
              },
            ],
          },
          {
            id: 'prohibited',
            number: '06',
            title: 'Prohibited Uses',
            paragraphs: ['When accessing this Site, you agree not to:'],
            bullets: [
              {
                text: 'Conduct cyberattacks, unauthorized vulnerability scanning, excessive traffic loads (DDoS), or actions that disrupt Site infrastructure.',
              },
              {
                text: 'Attempt unauthorized access to the administration/CMS panel (/admin), internal API endpoints, or Cloudflare Access security systems.',
              },
              {
                text: 'Use this Site for activities that violate the laws of the Republic of Indonesia or spread false information on behalf of Gendigital.id.',
              },
            ],
          },
          {
            id: 'third-party',
            number: '07',
            title: 'Third-Party Links',
            paragraphs: [
              'This Site contains links to external services such as Telegram (t.me/gendigital_id), GitHub, or third-party demos. Gendigital.id does not control the content, policies, or availability of external services and recommends reviewing each platform’s respective terms.',
            ],
          },
          {
            id: 'liability',
            number: '08',
            title: 'Limitation of Liability',
            paragraphs: [
              'This Site and all information within it are provided "as is". While we strive to maintain content accuracy and uptime, we do not guarantee uninterrupted or error-free operation at all times. To the extent permitted by applicable law, Gendigital.id is not liable for indirect or consequential damages arising from the use of information on this Site or temporary service unavailability.',
            ],
          },
          {
            id: 'changes',
            number: '09',
            title: 'Changes to Terms',
            paragraphs: [
              'We may update these Terms of Service from time to time to reflect service developments or regulatory updates. The latest revision date will always be displayed at the top of this page.',
            ],
          },
          {
            id: 'law',
            number: '10',
            title: 'Governing Law & Dispute Resolution',
            paragraphs: [
              'These Terms of Service are governed by and construed in accordance with the laws of the Republic of Indonesia. In the event of any dispute, the parties agree to prioritize amicable settlement before pursuing legal remedies through the competent court in [City/Regency of Domicile].',
            ],
          },
          {
            id: 'contact',
            number: '11',
            title: 'Official Contact',
            paragraphs: ['For questions regarding these Terms of Service, please contact us via:'],
            bullets: [
              { label: 'Website:', text: 'https://gendigital-web.gendigital-id.workers.dev/ (or gendigital.id)' },
              { label: 'Telegram:', text: 'https://t.me/gendigital_id' },
              { label: 'Email:', text: '[Official Email]' },
              { label: 'Location:', text: '[City/Regency of Domicile], Indonesia' },
            ],
          },
        ]
      : [
          {
            id: 'about',
            number: '01',
            title: 'Tentang Kami & Ruang Lingkup Layanan',
            paragraphs: [
              'Gendigital.id (Solusi Aplikasi Digital) adalah penyedia layanan pengembangan perangkat lunak dan solusi digital yang dikelola oleh [Nama Legal / Tim Pengelola Gendigital.id] dan terbuka bagi berbagai kalangan, termasuk individu, mahasiswa, pelaku usaha/UMKM, komunitas, serta instansi pemerintah maupun swasta.',
              'Situs ini berfungsi sebagai media informasi profil, katalog portofolio, informasi roadmap pengembangan, pengumuman promo, serta pintu masuk konsultasi awal.',
            ],
          },
          {
            id: 'portfolio',
            number: '02',
            title: 'Informasi Portofolio, Prototipe, dan Promo',
            bullets: [
              {
                label: 'Status Proyek:',
                text: 'Setiap proyek di halaman portofolio ditampilkan sesuai kategorinya — dibedakan antara produk resmi Gendigital.id (seperti HPP & Pricing Smart dan Smart Inventory Management), studi kasus/showcase kapabilitas teknis, serta proyek berstatus prototipe (seperti Benan Island Resort Booking). Konten demonstrasi atau prototipe tidak merepresentasikan komitmen produksi penuh maupun ketersediaan fitur akhir tanpa penyesuaian lebih lanjut.',
              },
              {
                label: 'Roadmap:',
                text: 'Daftar fitur atau proyek pada halaman Roadmap bersifat rencana pengembangan indikatif dan dapat berubah sewaktu-waktu tanpa pemberitahuan sebelumnya.',
              },
              {
                label: 'Promo & Penawaran:',
                text: 'Promo yang tampil pada Situs hanya berlaku selama periode aktif yang ditentukan, mengikuti syarat dan ketentuan masing-masing program, serta dapat dihentikan atau diperbarui sewaktu-waktu.',
              },
            ],
          },
          {
            id: 'consultation',
            number: '03',
            title: 'Konsultasi Awal & Perjanjian Proyek',
            bullets: [
              {
                text: 'Sesi diskusi atau konsultasi awal (termasuk penawaran "Konsultasi & Diskusi Sistem Gratis" melalui tautan Telegram resmi https://t.me/gendigital_id atau kanal lain) bersifat eksploratif dan belum membentuk ikatan kontrak kerja yang mengikat.',
              },
              {
                text: 'Ruang lingkup pekerjaan, jadwal, biaya, dukungan teknis, pemeliharaan, hak kekayaan intelektual hasil pekerjaan, serta Service Level Agreement (SLA) baru berlaku secara sah apabila dituangkan dalam dokumen kesepakatan tertulis (Surat Perjanjian Kerja / kontrak / invoice resmi) yang disetujui kedua pihak.',
              },
            ],
          },
          {
            id: 'products',
            number: '04',
            title: 'Ketentuan Produk & Aplikasi Terpisah',
            paragraphs: [
              'Apabila Anda menggunakan aplikasi, Progressive Web App (PWA), atau perangkat lunak terpisah yang dirilis oleh Gendigital.id (seperti HPP & Pricing Smart atau Smart Inventory Management), penggunaan tersebut dapat tunduk pada ketentuan lisensi tambahan, termasuk syarat aktivasi lisensi perangkat apabila berlaku.',
            ],
          },
          {
            id: 'ip',
            number: '05',
            title: 'Hak Kekayaan Intelektual',
            bullets: [
              {
                text: 'Seluruh materi visual, logo Gendigital.id, desain antarmuka, tata letak, teks, banner, serta dokumentasi yang ditampilkan di Situs merupakan milik Gendigital.id atau digunakan berdasarkan izin yang sah.',
              },
              {
                text: 'Anda tidak diperkenankan menyalin, memodifikasi, mendistribusikan ulang, atau menggunakan ulang aset merek Gendigital.id untuk tujuan komersial maupun peniruan identitas tanpa izin tertulis.',
              },
              {
                text: 'Kode sumber publik yang ditautkan ke repositori GitHub eksternal tunduk pada lisensi perangkat lunak yang berlaku di masing-masing repositori.',
              },
            ],
          },
          {
            id: 'prohibited',
            number: '06',
            title: 'Penggunaan yang Dilarang',
            paragraphs: ['Saat mengakses Situs ini, Anda setuju untuk tidak:'],
            bullets: [
              {
                text: 'Melakukan serangan siber, pemindaian kerentanan tanpa izin, pengiriman beban berlebih (DDoS), atau tindakan yang mengganggu kinerja infrastruktur Situs.',
              },
              {
                text: 'Mencoba mengakses secara tidak sah panel administrasi/CMS (/admin), endpoint API internal, maupun sistem keamanan berbasis Cloudflare Access.',
              },
              {
                text: 'Menggunakan Situs ini untuk aktivitas yang melanggar hukum di Republik Indonesia atau menyebarkan informasi palsu yang mengatasnamakan Gendigital.id.',
              },
            ],
          },
          {
            id: 'third-party',
            number: '07',
            title: 'Tautan Pihak Ketiga',
            paragraphs: [
              'Situs ini memuat tautan menuju layanan eksternal seperti Telegram (t.me/gendigital_id), GitHub, atau demo pihak ketiga. Gendigital.id tidak mengendalikan isi, kebijakan, maupun ketersediaan layanan eksternal tersebut dan menyarankan Anda meninjau ketentuan masing-masing platform.',
            ],
          },
          {
            id: 'liability',
            number: '08',
            title: 'Batasan Tanggung Jawab',
            paragraphs: [
              'Situs dan seluruh informasinya disediakan "sebagaimana adanya" (as is). Kami berupaya menjaga akurasi konten dan ketersediaan Situs, namun tidak menjamin Situs akan beroperasi tanpa gangguan atau bebas kesalahan setiap saat. Sejauh diizinkan oleh hukum yang berlaku, Gendigital.id tidak bertanggung jawab atas kerugian tidak langsung maupun konsekuensial yang timbul dari penggunaan informasi di Situs ini atau ketidaktersediaan layanan sementara.',
            ],
          },
          {
            id: 'changes',
            number: '09',
            title: 'Perubahan Ketentuan',
            paragraphs: [
              'Kami dapat memperbarui Ketentuan Layanan ini dari waktu ke waktu untuk menyesuaikan perkembangan layanan maupun peraturan. Tanggal pembaruan terbaru akan selalu dicantumkan di bagian atas halaman ini.',
            ],
          },
          {
            id: 'law',
            number: '10',
            title: 'Hukum yang Berlaku & Penyelesaian Sengketa',
            paragraphs: [
              'Ketentuan Layanan ini diatur dan ditafsirkan berdasarkan hukum Republik Indonesia. Apabila terjadi perselisihan, para pihak sepakat untuk mengutamakan musyawarah mufakat terlebih dahulu sebelum menempuh jalur hukum melalui pengadilan yang berwenang di [Kota/Kabupaten Domisili].',
            ],
          },
          {
            id: 'contact',
            number: '11',
            title: 'Kontak Resmi',
            paragraphs: ['Untuk pertanyaan mengenai Ketentuan Layanan ini, hubungi kami melalui:'],
            bullets: [
              { label: 'Website:', text: 'https://gendigital-web.gendigital-id.workers.dev/ (atau gendigital.id)' },
              { label: 'Telegram:', text: 'https://t.me/gendigital_id' },
              { label: 'Email:', text: '[Email Resmi]' },
              { label: 'Lokasi:', text: '[Kota/Kabupaten Domisili], Indonesia' },
            ],
          },
        ];

  return (
    <article className="py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--text-muted) hover:text-(--brand-royal) transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            {t('Kembali ke Beranda', 'Back to Home')}
          </Link>

          <Link
            to="/privacy"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-(--border-subtle) bg-(--bg-surface) text-xs font-semibold text-(--brand-navy) hover:border-(--brand-royal) hover:text-(--brand-royal) transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-(--brand-royal)" strokeWidth={1.75} />
            {t('Baca Kebijakan Privasi', 'Read Privacy Policy')}
          </Link>
        </div>

        {/* Header */}
        <header className="mt-6 pb-8 border-b border-(--border-subtle)">
          <div className="flex items-center gap-2.5">
            <PixelMark mode="light" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-(--text-muted)">
              {t('DOKUMEN LEGAL', 'LEGAL DOCUMENT')}
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-(--brand-navy)">
            {t('Ketentuan Layanan — Gendigital.id', 'Terms of Service — Gendigital.id')}
          </h1>
          <p className="mt-3 font-mono-tabular text-xs text-(--text-muted)">
            {t('Terakhir diperbarui: 23 Desember 2026', 'Last updated: December 23, 2026')}
          </p>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-(--text-secondary) max-w-[72ch]">
            {t(
              'Selamat datang di website profil resmi Gendigital.id (https://gendigital-web.gendigital-id.workers.dev/ dan/atau domain resmi gendigital.id, selanjutnya disebut "Situs"). Dengan mengakses atau menggunakan Situs ini, Anda dianggap telah membaca, memahami, dan menyetujui Ketentuan Layanan berikut.',
              'Welcome to the official profile website of Gendigital.id (https://gendigital-web.gendigital-id.workers.dev/ and/or official domain gendigital.id, hereinafter referred to as the "Site"). By accessing or using this Site, you are deemed to have read, understood, and agreed to the following Terms of Service.',
            )}
          </p>
        </header>

        {/* Body + Sticky TOC */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="hidden lg:block lg:col-span-4 sticky top-24">
            <div className="card-elevated p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-(--brand-navy)">
                <FileText className="w-4 h-4 text-(--brand-royal)" strokeWidth={1.75} />
                <span>{t('Daftar Pasal', 'Table of Contents')}</span>
              </div>
              <nav aria-label={t('Navigasi Ketentuan Layanan', 'Terms navigation')} className="mt-3 space-y-1">
                {sections.map((sec) => (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    className="flex items-baseline gap-2.5 py-1.5 text-xs text-(--text-secondary) hover:text-(--brand-royal) transition-colors"
                  >
                    <span className="font-mono-tabular text-[10px] font-semibold text-(--brand-royal) shrink-0">
                      {sec.number}
                    </span>
                    <span className="leading-snug">{sec.title}</span>
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          <div className="lg:col-span-8 space-y-5">
            {sections.map((sec) => (
              <section
                key={sec.id}
                id={sec.id}
                className="scroll-mt-24 card-elevated p-5 sm:p-7"
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-mono-tabular text-[11px] font-bold px-2 py-0.5 rounded-sm bg-[#1E6BFF]/10 text-(--brand-royal) border border-[#1E6BFF]/25">
                    {sec.number}
                  </span>
                  <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-(--brand-navy)">
                    {sec.title}
                  </h2>
                </div>

                {sec.paragraphs?.map((para, idx) => (
                  <p
                    key={idx}
                    className="mt-3 text-sm leading-relaxed text-(--text-secondary)"
                  >
                    {para}
                  </p>
                ))}

                {sec.bullets ? (
                  <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-(--text-secondary) list-disc pl-5">
                    {sec.bullets.map((item, idx) => (
                      <li key={idx}>
                        {item.label ? (
                          <strong className="font-semibold text-(--text-primary)">
                            {item.label}{' '}
                          </strong>
                        ) : null}
                        {item.text}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}

            <div className="card-elevated p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-(--brand-navy)">
                  {t('Ada pertanyaan terkait Ketentuan Layanan?', 'Questions about these Terms?')}
                </p>
                <p className="mt-0.5 text-xs text-(--text-secondary)">
                  {t(
                    'Hubungi tim Gendigital.id langsung melalui Telegram resmi kami.',
                    'Reach the Gendigital.id team directly on our official Telegram.',
                  )}
                </p>
              </div>
              <a
                href={BRAND.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-(--brand-royal) text-white text-xs font-semibold hover:bg-(--brand-royal-hover) transition-colors shrink-0"
              >
                Telegram ({BRAND.telegramHandle})
              </a>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
