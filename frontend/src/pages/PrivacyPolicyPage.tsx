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
  footerNote?: string;
}

export function PrivacyPolicyPage() {
  const { locale, t } = useI18n();

  const sections: LegalSection[] =
    locale === 'en'
      ? [
          {
            id: 'collected',
            number: '01',
            title: 'Information We Collect',
            paragraphs: [
              'In general, you can browse this Site without creating an account. Information that may be processed includes:',
            ],
            bullets: [
              {
                label: 'Information you provide voluntarily:',
                text: 'When you contact us via Telegram, email, or the consultation form (where available), we may receive your name, contact details (Telegram username, phone number, or email address), optional affiliation (such as business/institution/campus), and a summary of your project needs.',
              },
              {
                label: 'Standard technical data:',
                text: 'As with standard websites served over a content delivery network, our infrastructure (Cloudflare) may process technical data such as IP address, browser/device type, operating system, language preference, visited pages, and access timestamps for page delivery and network security.',
              },
            ],
          },
          {
            id: 'purpose',
            number: '02',
            title: 'How We Use Information',
            paragraphs: ['Such information is reasonably used to:'],
            bullets: [
              { text: 'Respond to inquiries, discussion requests, and project consultations you submit.' },
              { text: 'Maintain reliability, performance, and protect the Site against abuse or malicious access.' },
              { text: 'Prepare estimates, technical proposals, or follow up on collaborations upon your request.' },
              { text: 'Comply with applicable legal obligations in Indonesia.' },
            ],
            footerNote: 'We do not sell, rent, or trade visitor personal data to third parties.',
          },
          {
            id: 'cookies',
            number: '03',
            title: 'Cookies & Browser Local Storage',
            bullets: [
              {
                text: 'This Site uses limited browser local storage or functional cookies where needed to store user display preferences (such as ID | EN language selection and theme mode).',
              },
              {
                text: 'Network security services such as Cloudflare may set essential technical cookies (e.g., bot/security protection and Cloudflare Access authentication strictly for administrators accessing the /admin CMS area).',
              },
              {
                text: 'If we introduce analytics or non-essential cookies in the future, this policy will be updated accordingly.',
              },
            ],
          },
          {
            id: 'separate-apps',
            number: '04',
            title: 'Data in Separate Applications (PWA / Official Products)',
            paragraphs: [
              'Please distinguish between this Company Profile Site and separate applications built by Gendigital.id:',
            ],
            bullets: [
              {
                text: 'In local-first PWA products such as HPP & Pricing Smart and Smart Inventory Management, operational data and inventory records are generally stored directly on the user’s device (IndexedDB) with local encryption (AES-256 / AES-256-GCM) and are not sent to this Company Profile Site’s database.',
              },
              {
                text: 'Specifically for device license activation features (when enabled on certain products), technical license metadata required for verification may be processed through Cloudflare Workers backend infrastructure and Cloudflare D1 database.',
              },
            ],
          },
          {
            id: 'infrastructure',
            number: '05',
            title: 'Infrastructure & Third-Party Services',
            paragraphs: ['In operating this Site, we utilize trusted infrastructure services:'],
            bullets: [
              {
                label: 'Cloudflare (Workers, D1, R2, and Access):',
                text: 'For web application hosting, public catalog/promo storage, media asset storage, network security, and admin access restriction.',
              },
              {
                label: 'Telegram (https://t.me/gendigital_id):',
                text: 'Communications conducted after clicking our Telegram consultation link are governed by Telegram’s privacy policy.',
              },
              {
                label: 'GitHub:',
                text: 'Code repositories and external portfolio links are governed by GitHub’s privacy policy.',
              },
            ],
          },
          {
            id: 'security',
            number: '06',
            title: 'Data Security & Retention',
            paragraphs: [
              'We implement reasonable technical and operational safeguards, including HTTPS/TLS encryption in transit, permission-based access control on the CMS admin panel via Cloudflare Access, and data minimization principles. However, please note that no method of electronic transmission or storage is completely risk-free.',
              'Communication data you submit is generally retained only as long as needed to follow up on consultations, execute collaborations, or fulfill relevant legal/administrative obligations, and may be deleted or anonymized once no longer required.',
            ],
          },
          {
            id: 'rights',
            number: '07',
            title: 'Your Personal Data Rights',
            paragraphs: [
              'In accordance with applicable law, you have the right to submit requests regarding personal data you have shared with us, including:',
            ],
            bullets: [
              { text: 'Requesting information about stored personal data.' },
              { text: 'Requesting updates or corrections to inaccurate data.' },
              {
                text: 'Withdrawing consent or requesting deletion of personal data (to the extent it does not conflict with statutory retention obligations or active contract performance).',
              },
            ],
          },
          {
            id: 'children',
            number: '08',
            title: 'Children’s Privacy',
            paragraphs: [
              'This Site is intended for general visitors and professional/academic collaboration, and is not specifically designed to collect personal data from minors without parent or guardian consent.',
            ],
          },
          {
            id: 'changes',
            number: '09',
            title: 'Changes to This Privacy Policy',
            paragraphs: [
              'We may update this Privacy Policy from time to time in line with Site feature changes or regulatory updates. Changes take effect upon publication on this page with an updated revision date.',
            ],
          },
          {
            id: 'contact',
            number: '10',
            title: 'Privacy Contact',
            paragraphs: [
              'For inquiries, data access requests, or deletion requests, please contact the Gendigital.id administrator via:',
            ],
            bullets: [
              { label: 'Person in Charge:', text: '[Person in Charge / Gendigital.id Team]' },
              { label: 'Telegram:', text: 'https://t.me/gendigital_id' },
              { label: 'Email:', text: '[Official Email]' },
              { label: 'Website:', text: 'https://gendigital.my.id (or gendigital-web.gendigital-id.workers.dev)' },
            ],
          },
        ]
      : [
          {
            id: 'collected',
            number: '01',
            title: 'Informasi yang Kami Kumpulkan',
            paragraphs: [
              'Secara umum, Anda dapat menjelajahi Situs ini tanpa membuat akun. Informasi yang mungkin diproses meliputi:',
            ],
            bullets: [
              {
                label: 'Data yang Anda berikan secara sukarela:',
                text: 'Saat Anda menghubungi kami melalui Telegram, email, atau formulir konsultasi (jika tersedia), kami dapat menerima nama, kontak (username Telegram, nomor telepon, atau alamat email), afiliasi (opsional, misalnya usaha/instansi/kampus), serta ringkasan kebutuhan proyek Anda.',
              },
              {
                label: 'Data teknis standar:',
                text: 'Seperti situs web pada umumnya yang berjalan di atas jaringan distribusi konten, infrastruktur kami (Cloudflare) dapat memproses data teknis seperti alamat IP, jenis browser/perangkat, sistem operasi, bahasa preferensi, halaman yang diakses, serta catatan waktu akses untuk keperluan pengiriman halaman dan keamanan jaringan.',
              },
            ],
          },
          {
            id: 'purpose',
            number: '02',
            title: 'Tujuan Penggunaan Informasi',
            paragraphs: ['Informasi tersebut digunakan secara wajar untuk:'],
            bullets: [
              { text: 'Menanggapi pertanyaan, permintaan diskusi, dan konsultasi proyek yang Anda ajukan.' },
              { text: 'Menjaga keandalan, performa, serta melindungi Situs dari penyalahgunaan atau akses berbahaya.' },
              { text: 'Menyusun estimasi, proposal teknis, atau menindaklanjuti kerja sama apabila Anda memintanya.' },
              { text: 'Mematuhi kewajiban hukum yang berlaku di Indonesia.' },
            ],
            footerNote: 'Kami tidak menjual, menyewakan, atau memperdagangkan data pribadi pengunjung kepada pihak ketiga.',
          },
          {
            id: 'cookies',
            number: '03',
            title: 'Cookie & Penyimpanan Lokal Browser',
            bullets: [
              {
                text: 'Situs ini menggunakan penyimpanan lokal browser (local storage) atau cookie fungsional secara terbatas jika diperlukan untuk menyimpan preferensi tampilan pengguna (seperti pilihan bahasa ID | EN).',
              },
              {
                text: 'Layanan keamanan jaringan seperti Cloudflare dapat menempatkan cookie teknis esensial (misalnya proteksi bot/keamanan dan autentikasi Cloudflare Access khusus bagi administrator yang membuka area CMS /admin).',
              },
              {
                text: 'Apabila di kemudian hari kami menambahkan layanan analitik atau cookie non-esensial, kebijakan ini akan diperbarui sebagaimana mestinya.',
              },
            ],
          },
          {
            id: 'separate-apps',
            number: '04',
            title: 'Data pada Aplikasi Terpisah (PWA / Produk Resmi)',
            paragraphs: [
              'Perlu dibedakan antara Situs Company Profile ini dan aplikasi terpisah milik Gendigital.id:',
            ],
            bullets: [
              {
                text: 'Pada produk local-first PWA seperti HPP & Pricing Smart dan Smart Inventory Management, data operasional dan catatan inventaris pengguna umumnya disimpan langsung secara lokal di perangkat pengguna (IndexedDB) dengan mekanisme enkripsi lokal (AES-256 / AES-256-GCM) dan tidak dikirimkan ke database Situs Company Profile ini.',
              },
              {
                text: 'Khusus fitur aktivasi lisensi perangkat (bila diaktifkan pada produk tertentu), metadata teknis lisensi yang diperlukan untuk verifikasi dapat diproses melalui infrastruktur backend Cloudflare Workers dan database Cloudflare D1.',
              },
            ],
          },
          {
            id: 'infrastructure',
            number: '05',
            title: 'Infrastruktur & Layanan Pihak Ketiga',
            paragraphs: ['Dalam mengoperasikan Situs, kami memanfaatkan layanan infrastruktur tepercaya:'],
            bullets: [
              {
                label: 'Cloudflare (Workers, D1, R2, dan Access):',
                text: 'Untuk hosting aplikasi web, penyimpanan konten katalog/promo publik, penyimpanan aset media, serta keamanan jaringan dan pembatasan akses admin.',
              },
              {
                label: 'Telegram (https://t.me/gendigital_id):',
                text: 'Komunikasi yang Anda lakukan setelah mengklik tautan konsultasi Telegram tunduk pada kebijakan privasi Telegram.',
              },
              {
                label: 'GitHub:',
                text: 'Repositori kode dan tautan portofolio eksternal tunduk pada kebijakan privasi GitHub.',
              },
            ],
          },
          {
            id: 'security',
            number: '06',
            title: 'Keamanan & Masa Penyimpanan Data',
            paragraphs: [
              'Kami menerapkan langkah pengamanan teknis dan operasional yang wajar, termasuk enkripsi transmisi HTTPS/TLS, pembatasan akses berbasis izin pada panel CMS admin melalui Cloudflare Access, serta prinsip pengumpulan data seperlunya. Meski demikian, perlu dipahami bahwa tidak ada metode transmisi maupun penyimpanan data elektronik yang sepenuhnya bebas risiko.',
              'Data komunikasi yang Anda kirimkan umumnya disimpan selama diperlukan untuk menindaklanjuti konsultasi, menjalankan kerja sama, atau memenuhi kewajiban hukum/administrasi yang relevan, lalu dapat dihapus atau dianonimkan apabila tidak lagi diperlukan.',
            ],
          },
          {
            id: 'rights',
            number: '07',
            title: 'Hak Anda atas Data Pribadi',
            paragraphs: [
              'Sesuai ketentuan hukum yang berlaku, Anda berhak untuk mengajukan permintaan terkait data pribadi yang pernah Anda kirimkan kepada kami, meliputi:',
            ],
            bullets: [
              { text: 'Meminta informasi mengenai data pribadi yang tersimpan.' },
              { text: 'Meminta pembaruan atau perbaikan data yang tidak akurat.' },
              {
                text: 'Menarik kembali persetujuan atau meminta penghapusan data pribadi (sejauh tidak bertentangan dengan kewajiban penyimpanan hukum atau pelaksanaan kontrak aktif).',
              },
            ],
          },
          {
            id: 'children',
            number: '08',
            title: 'Privasi Anak',
            paragraphs: [
              'Situs ini ditujukan untuk pengunjung umum dan kerja sama profesional/akademik, serta tidak dirancang secara khusus untuk mengumpulkan data pribadi anak di bawah umur tanpa persetujuan orang tua atau wali.',
            ],
          },
          {
            id: 'changes',
            number: '09',
            title: 'Perubahan Kebijakan Privasi',
            paragraphs: [
              'Kami dapat memperbarui Kebijakan Privasi ini sewaktu-waktu seiring perubahan fitur Situs atau penyesuaian regulasi. Perubahan berlaku efektif sejak dipublikasikan di halaman ini dengan tanggal pembaruan yang disesuaikan.',
            ],
          },
          {
            id: 'contact',
            number: '10',
            title: 'Kontak Privasi',
            paragraphs: [
              'Untuk pertanyaan, permintaan akses, atau penghapusan data pribadi, silakan hubungi pengelola Gendigital.id melalui:',
            ],
            bullets: [
              { label: 'Penanggung Jawab:', text: '[Nama Penanggung Jawab / Tim Gendigital.id]' },
              { label: 'Telegram:', text: 'https://t.me/gendigital_id' },
              { label: 'Email:', text: '[Email Resmi]' },
              { label: 'Website:', text: 'https://gendigital.my.id (atau gendigital-web.gendigital-id.workers.dev)' },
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
            to="/terms"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-(--border-subtle) bg-(--bg-surface) text-xs font-semibold text-(--brand-navy) hover:border-(--brand-royal) hover:text-(--brand-royal) transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-(--brand-royal)" strokeWidth={1.75} />
            {t('Baca Ketentuan Layanan', 'Read Terms of Service')}
          </Link>
        </div>

        {/* Header */}
        <header className="mt-6 pb-8 border-b border-(--border-subtle)">
          <div className="flex items-center gap-2.5">
            <PixelMark mode="light" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-(--text-muted)">
              {t('PELINDUNGAN DATA', 'DATA PROTECTION')}
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-(--brand-navy)">
            {t('Kebijakan Privasi — Gendigital.id', 'Privacy Policy — Gendigital.id')}
          </h1>
          <p className="mt-3 font-mono-tabular text-xs text-(--text-muted)">
            {t('Terakhir diperbarui: 23 Desember 2026', 'Last updated: December 23, 2026')}
          </p>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-(--text-secondary) max-w-[72ch]">
            {t(
              'Gendigital.id menghargai dan berupaya melindungi privasi setiap pengunjung serta calon klien sesuai prinsip umum peraturan perundang-undangan yang berlaku di Indonesia, termasuk Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP). Kebijakan ini menjelaskan bagaimana informasi dikumpulkan, digunakan, disimpan, dan dilindungi saat Anda mengakses website profil Gendigital.id (https://gendigital.my.id dan/atau gendigital-web.gendigital-id.workers.dev).',
              'Gendigital.id respects and strives to protect the privacy of every visitor and prospective client in accordance with Indonesian laws and regulations, including Law No. 27 of 2022 on Personal Data Protection (UU PDP). This policy explains how information is collected, used, stored, and protected when you access the Gendigital.id profile website (https://gendigital.my.id and/or gendigital-web.gendigital-id.workers.dev).',
            )}
          </p>
        </header>

        {/* Body + Sticky TOC */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="hidden lg:block lg:col-span-4 sticky top-24">
            <div className="card-elevated p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-(--brand-navy)">
                <ShieldCheck className="w-4 h-4 text-(--brand-royal)" strokeWidth={1.75} />
                <span>{t('Daftar Bagian', 'Table of Contents')}</span>
              </div>
              <nav aria-label={t('Navigasi Kebijakan Privasi', 'Privacy policy navigation')} className="mt-3 space-y-1">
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

                {sec.footerNote ? (
                  <p className="mt-4 pt-3 border-t border-(--border-subtle) text-xs font-semibold text-(--brand-navy)">
                    {sec.footerNote}
                  </p>
                ) : null}
              </section>
            ))}

            <div className="card-elevated p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-(--brand-navy)">
                  {t('Permintaan terkait data pribadi?', 'Requests regarding your personal data?')}
                </p>
                <p className="mt-0.5 text-xs text-(--text-secondary)">
                  {t(
                    'Hubungi pengelola Gendigital.id melalui Telegram resmi kami.',
                    'Contact the Gendigital.id team via our official Telegram.',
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
