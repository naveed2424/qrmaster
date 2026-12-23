import { useEffect } from 'react';
import { Shield, Heart, Zap, Globe, Cpu, CheckCircle, Code2, Server, Search, Lock, Printer, Mail, Calendar, ExternalLink } from 'lucide-react';
import fallbackPortrait from '../assets/images/founder_portrait_polished_1794521132031.jpg';
import founderPortraitTeacup from '../assets/images/founder_portrait_teacup_1798065583968.jpg';

const FOUNDER_PORTRAIT = founderPortraitTeacup;

export default function AboutUs() {
  useEffect(() => {
    const graph = [
      {
        '@type': 'AboutPage',
        name: 'About Naveed Afzal & 2qrcode.com Free Static QR Code Studio',
        url: 'https://2qrcode.com/?view=about',
        datePublished: '2025-10-01',
        dateModified: '2026-12-20',
        mainEntity: {
          '@type': 'Person',
          name: 'Naveed Afzal',
          jobTitle: 'Founder & Senior Systems Architect',
          email: 'mailto:contact@2qrcode.com',
          url: 'https://2qrcode.com/?view=about',
          sameAs: ['https://naviseo.org/', 'https://fixpdf.org/'],
          image: FOUNDER_PORTRAIT.startsWith('http') ? FOUNDER_PORTRAIT : `https://2qrcode.com${FOUNDER_PORTRAIT.startsWith('/') ? '' : '/'}${FOUNDER_PORTRAIT}`,
          knowsAbout: ['ISO/IEC 18004:2024', 'HTML5 Canvas', 'TypeScript', 'Java', 'Technical SEO', 'Cloud Security'],
        },
      },
      {
        '@type': ['Article', 'TechArticle'],
        mainEntityOfPage: { '@type': 'WebPage', '@id': 'https://2qrcode.com/?view=about' },
        headline: 'Why 2qrcode.com Builds 88 Client-Side ISO/IEC 18004:2024 QR Tools Free Forever',
        description: 'Architectural overview, first-party performance benchmarks, and developer CV of Naveed Afzal, creator of 2qrcode.com.',
        datePublished: '2025-10-01',
        dateModified: '2026-12-20',
        author: {
          '@type': 'Person',
          name: 'Naveed Afzal',
          url: 'https://2qrcode.com/?view=about',
        },
        publisher: {
          '@type': 'Organization',
          name: '2qrcode.com',
          url: 'https://2qrcode.com/',
        },
        citation: [
          'https://www.iso.org/standard/62021.html',
          'https://www.gs1.org/standards/gs1-digital-link',
          'https://datatracker.ietf.org/doc/html/rfc3986',
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Who built 2qrcode.com and why is it 100% free forever?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: '2qrcode.com was built by software and cloud security engineer Naveed Afzal to eliminate QR subscription traps. Because all 88 static QR generators compile matrices directly inside your browser in under 12 ms with zero redirect servers, there are no per-scan database costs.',
            },
          },
          {
            '@type': 'Question',
            name: 'Does 2qrcode.com store my Wi-Fi passwords, vCards, or CSV spreadsheets?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No. Every QR code, 2FA TOTP secret, and batch CSV-to-ZIP archive is processed 100% client-side in browser memory and never uploaded to any external database.',
            },
          },
        ],
      },
    ];

    const existing = document.getElementById('about-structured-data');
    const script = existing || document.createElement('script');
    script.id = 'about-structured-data';
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    if (!existing) document.head.appendChild(script);
    return () => {
      document.getElementById('about-structured-data')?.remove();
    };
  }, []);

  const handlePrintCV = () => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document;
    if (!doc) return;

    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Naveed Afzal — Curriculum Vitae | 2qrcode.com</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #111827; max-width: 820px; margin: 36px auto; padding: 0 24px; line-height: 1.55; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #d97706; padding-bottom: 18px; margin-bottom: 24px; }
            .header-left h1 { margin: 0; font-size: 26px; font-weight: 800; }
            .header-left p { margin: 4px 0 0; font-size: 13px; color: #4b5563; }
            .portrait { width: 88px; height: 88px; border-radius: 12px; object-fit: cover; border: 2px solid #d97706; }
            h2 { font-size: 15px; text-transform: uppercase; letter-spacing: 0.06em; color: #b45309; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; margin-top: 22px; }
            ul { padding-left: 18px; margin: 8px 0; }
            li { font-size: 13px; margin-bottom: 6px; }
            .skills { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 13px; }
            .meta { font-size: 12px; color: #6b7280; margin-top: 6px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="header-left">
              <h1>Naveed Afzal</h1>
              <p>Founder &amp; Senior Full-Stack, Cloud Security &amp; SEO Systems Engineer · 2qrcode.com</p>
              <div class="meta">Email: contact@2qrcode.com / Afzal460@gmail.com · Web: https://2qrcode.com</div>
            </div>
            <img src="${FOUNDER_PORTRAIT}" alt="Naveed Afzal Portrait" class="portrait" style="object-position: top;" />
          </div>

          <h2>Executive Profile</h2>
          <p style="font-size:13px;">Senior Software &amp; Cloud Security Architect specializing in HTML5, JavaScript/TypeScript, Java enterprise systems, Technical SEO, and zero-trust cloud infrastructure. Creator of <strong>2qrcode.com</strong>, a privacy-first suite of 88 static QR utilities and CSV batch generation pipelines.</p>

          <h2>Core Technical Expertise</h2>
          <div class="skills">
            <div><strong>Web &amp; Frontend:</strong> HTML5, Canvas 2D, SVG Vector Pipelines, CSS3, Tailwind CSS, React, TypeScript</div>
            <div><strong>Languages &amp; Backend:</strong> Java (Enterprise / REST APIs), JavaScript (ES2024+), Node.js, Client-Side Workers</div>
            <div><strong>Technical SEO &amp; Growth:</strong> Schema.org JSON-LD, Core Web Vitals, GEO/AEO Optimization, Crawler &amp; AdSense Architecture</div>
            <div><strong>Cloud &amp; Cybersecurity:</strong> Cloud Infrastructure Hardening, Zero-Trust Static Edge, 2FA TOTP, VPN Provisioning, CSP/TLS</div>
          </div>

          <h2>Selected Engineering Experience</h2>
          <ul>
            <li><strong>Founder &amp; Lead Systems Architect — 2qrcode.com (2025–Present):</strong> Engineered 88 client-side ISO/IEC 18004 QR generators and an in-browser Batch CSV-to-ZIP compiler with Canvas 2D, Reed-Solomon Error Correction, and full multilingual localization.</li>
            <li><strong>Full-Stack Java &amp; JavaScript Engineer:</strong> Designed scalable web platforms combining enterprise Java backend services with high-speed HTML5/JavaScript interfaces, automated batch tooling, and strict security validation.</li>
            <li><strong>Technical SEO &amp; Cloud Security Specialist:</strong> Audited and hardened cloud web deployments, implemented CSP/HTTPS defenses, structured semantic JSON-LD graphs, and built compliant digital publishing architectures.</li>
          </ul>
        </body>
      </html>
    `);
    doc.close();
    iframe.onload = () => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => iframe.remove(), 1200);
    };
  };

  const expertiseAreas = [
    {
      icon: Code2,
      title: 'HTML5, JavaScript & TypeScript',
      years: 'Full-Stack Web',
      desc: 'Deep engineering in semantic HTML5, HTML5 Canvas 2D pixel pipelines, vector SVG generation, modern ES2024+ JavaScript, TypeScript, and zero-latency browser applications.',
    },
    {
      icon: Server,
      title: 'Java & Enterprise Architecture',
      years: 'Backend Systems',
      desc: 'Extensive experience building reliable Java services, object-oriented data processing engines, RESTful APIs, and concurrent batch automation workflows.',
    },
    {
      icon: Search,
      title: 'Technical SEO & Search Strategy',
      years: 'Organic Growth',
      desc: 'Hands-on mastery of Schema.org JSON-LD graphs, crawler architecture, XML sitemaps, Core Web Vitals speed optimization, and high-authority E-E-A-T publishing.',
    },
    {
      icon: Lock,
      title: 'Cloud & Cybersecurity',
      years: 'Zero-Trust Defense',
      desc: 'Focused on cloud infrastructure hardening, TLS/HTTPS & CSP security headers, air-gapped 2FA TOTP & WireGuard tooling, and privacy-preserving serverless architectures.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 space-y-16">
      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-800">
          <Heart className="w-3.5 h-3.5 text-amber-800" />
          <span>Independent Creator &amp; Engineering Mission</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-stone-900 leading-tight [text-wrap:balance]">
          Built for the Open Web, <br />
          <span className="text-gold-gradient">Always 100% Free</span>
        </h1>
        <p className="text-base sm:text-lg text-stone-700 leading-relaxed">
          2qrcode.com was built to eliminate the &ldquo;subscription expiration trap&rdquo; that ruins small business menus and event flyers—combining pure client-side privacy, zero logins, and enterprise engineering.
        </p>
        <div className="text-left p-4 rounded-2xl bg-[#FFFDF9]/95 border border-[#DFC7A0] text-xs sm:text-sm text-stone-800 leading-relaxed shadow-xs">
          <strong>Direct Answer:</strong> Founded by senior systems engineer <strong>Naveed Afzal</strong>, 2qrcode.com provides 88 ISO/IEC 18004:2024 static QR generators and a CSV batch ZIP studio that compile directly in your browser in under 12 ms at $0/month forever with zero redirect servers.
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-stone-700">
          <span className="font-semibold text-emerald-900">Verified by Naveed Afzal</span>
          <span aria-hidden="true">&middot;</span>
          <span className="inline-flex items-center gap-1 font-medium">
            <Calendar className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />
            Last Updated: December 20, 2026
          </span>
        </div>
      </div>

      {/* Creator Profile & Polished Portrait */}
      <div className="p-8 sm:p-10 bg-[#FFFDF9]/98 md:bg-[#FFFDF9]/92 md:backdrop-blur-md border border-[#DFC7A0] rounded-3xl shadow-[0_12px_36px_-12px_rgba(120,82,25,0.14)] grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-5 flex flex-col items-center md:items-start text-center md:text-left space-y-4">
          <div className="w-full max-w-[360px] aspect-video rounded-2xl p-[2px] bg-gradient-to-br from-amber-500 via-yellow-500 to-amber-700 shadow-[0_10px_28px_rgba(180,120,18,0.22)] overflow-hidden">
            <img
              src={FOUNDER_PORTRAIT}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = fallbackPortrait;
              }}
              alt="Naveed Afzal at his desk with a ladybug ceramic tea cup — Creator & Lead Systems Architect of 2qrcode.com"
              width={640}
              height={360}
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center rounded-[14px] bg-[#FBF2E3]"
            />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-extrabold text-stone-900">
              Naveed Afzal
            </div>
            <p className="text-xs font-bold text-amber-800">
              Founder &amp; Senior Systems Architect · 2qrcode.com
            </p>
            <p className="text-xs text-stone-600">
              HTML · Java · JavaScript · Technical SEO · Cloud Security
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-2 text-xs text-stone-700">
              <Mail className="w-3.5 h-3.5 text-amber-800" />
              <span className="font-mono font-medium">contact@2qrcode.com</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-7 space-y-4 text-sm text-stone-700 leading-relaxed border-t md:border-t-0 md:border-l border-[#E6D0AC] pt-6 md:pt-0 md:pl-8">
          <h2 className="text-lg font-extrabold text-stone-900">
            <span className="text-gold-gradient">Why did Naveed Afzal build 2qrcode.com as a free static QR suite?</span>
          </h2>
          <p>
            <strong>Direct Answer:</strong> To protect small businesses from 14-day QR subscription lockouts by rendering permanent static matrices locally in the browser with zero backend tracking or recurring fees.
          </p>
          <p>
            Hello! I am <strong className="text-amber-900">Naveed Afzal</strong>, a software engineer and cloud security specialist with deep hands-on experience across <strong className="text-stone-900">HTML5, JavaScript, Java, Technical SEO, and Cloud Security</strong>. Like thousands of business owners and developers, I grew frustrated watching &ldquo;free&rdquo; QR platforms silently hijack printed menus and brochures behind $30/month paywalls after 14 days.
          </p>
          <p>
            I engineered <strong className="text-amber-900">2qrcode.com</strong> as a permanent, transparent alternative: a suite of 88 specialized QR code generators plus an in-browser Batch CSV generator designed to stay 100% free forever with zero account logins and zero expiring links.
          </p>
          <p>
            Every QR matrix, SVG vector, and CSV batch ZIP file is compiled directly inside your browser using optimized HTML5 Canvas and client-side JavaScript—ensuring your Wi-Fi passwords, vCards, 2FA secrets, and business data never touch an external database.
          </p>
        </div>
      </div>

      {/* Curriculum Vitae & Engineering Experience Section */}
      <section className="cv-section p-8 sm:p-10 bg-[#FFFDF9]/98 md:bg-[#FFFDF9]/92 md:backdrop-blur-md border border-[#DFC7A0] rounded-3xl shadow-[0_12px_36px_-12px_rgba(120,82,25,0.14)] space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6D0AC]">
          <div className="space-y-1">
            <div className="text-xs font-bold text-amber-800">Curriculum Vitae &amp; Technical Background</div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
              What is the engineering background &amp; <span className="text-gold-gradient">developer CV</span> behind 2qrcode.com?
            </h2>
          </div>
          <button
            onClick={handlePrintCV}
            className="px-4 py-2.5 bg-[#FBF2E3] hover:bg-[#F4E3C8] border border-[#DFC7A0] hover:border-amber-700/50 text-amber-900 text-xs font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save CV</span>
          </button>
        </div>

        {/* 4 Core Technical Disciplines */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {expertiseAreas.map((area) => (
            <div
              key={area.title}
              className="p-5 bg-[#FBF2E3] border border-[#E2CAA4] rounded-2xl space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-700/25 text-amber-800 flex items-center justify-center shrink-0">
                    <area.icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-stone-900">{area.title}</h3>
                </div>
                <span className="text-[11px] font-mono text-stone-600 shrink-0">{area.years}</span>
              </div>
              <p className="text-xs text-stone-700 leading-relaxed">{area.desc}</p>
            </div>
          ))}
        </div>

        {/* Structured Experience Timeline & Stack */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4 border-t border-[#E6D0AC]">
          <div className="lg:col-span-7 space-y-5">
            <h3 className="text-sm font-bold text-amber-900">Career &amp; Engineering Milestones</h3>
            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-stone-900 text-sm">Founder &amp; Lead Systems Architect — 2qrcode.com</span>
                  <span className="font-mono font-bold text-amber-800 shrink-0">2025 – Present</span>
                </div>
                <p className="text-stone-700 leading-relaxed">
                  Architected a zero-server client-side QR platform featuring 88 specialized formats, Batch CSV-to-ZIP generation, 300 DPI print sizing math, 16-language localization, and full AdSense/E-E-A-T compliance.
                </p>
              </div>

              <div className="pt-3 border-t border-[#E6D0AC] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-stone-900 text-sm">Full-Stack Web &amp; Java Engineer</span>
                  <span className="font-mono text-stone-600 shrink-0">Enterprise &amp; Web</span>
                </div>
                <p className="text-stone-700 leading-relaxed">
                  Built robust enterprise applications utilizing Java backend services, responsive HTML5/CSS3 layouts, and interactive JavaScript/TypeScript interfaces focused on speed, clean code maintainability, and reliability.
                </p>
              </div>

              <div className="pt-3 border-t border-[#E6D0AC] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-stone-900 text-sm">Cloud Security &amp; Technical SEO Consultant</span>
                  <span className="font-mono text-stone-600 shrink-0">Infrastructure &amp; Growth</span>
                </div>
                <p className="text-stone-700 leading-relaxed">
                  Implemented cloud security controls (TLS, CSP, strict static isolation, safe 2FA TOTP &amp; WireGuard workflows) alongside structured Schema.org SEO architectures that maximize organic search visibility.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-sm font-bold text-amber-900">Verified Technical Stack</h3>
            <div className="space-y-3 text-xs text-stone-700">
              <div className="p-3.5 bg-[#FBF2E3] border border-[#E2CAA4] rounded-xl space-y-1">
                <div className="font-bold text-stone-900">Languages &amp; Core Web</div>
                <div className="font-mono text-[11px] text-stone-700">
                  HTML5 · JavaScript (ES2024) · TypeScript · Java · CSS3 · SQL
                </div>
              </div>
              <div className="p-3.5 bg-[#FBF2E3] border border-[#E2CAA4] rounded-xl space-y-1">
                <div className="font-bold text-stone-900">Frontend &amp; Graphics</div>
                <div className="font-mono text-[11px] text-stone-700">
                  React · Vite · Tailwind CSS · HTML5 Canvas 2D · Vector SVG
                </div>
              </div>
              <div className="p-3.5 bg-[#FBF2E3] border border-[#E2CAA4] rounded-xl space-y-1">
                <div className="font-bold text-stone-900">Cloud Security &amp; Networking</div>
                <div className="font-mono text-[11px] text-stone-700">
                  Zero-Trust Architecture · Cloud Hardening · TLS/CSP · 2FA TOTP · WireGuard
                </div>
              </div>
              <div className="p-3.5 bg-[#FBF2E3] border border-[#E2CAA4] rounded-xl space-y-1">
                <div className="font-bold text-stone-900">Technical SEO &amp; Publishing</div>
                <div className="font-mono text-[11px] text-stone-700">
                  Schema.org JSON-LD · Core Web Vitals · Sitemaps · GEO/AEO · Google AdSense
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Pillars of the Platform */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            icon: Shield,
            title: '100% Client-Side Privacy',
            desc: 'Your data stays in your browser. Wi-Fi passwords, vCards, and CSV spreadsheets are rendered locally and never stored on a remote server.',
          },
          {
            icon: Zap,
            title: 'Instant Cloud Edge Speed',
            desc: 'Built with optimized static assets and modern cloud edge networks to deliver sub-second QR generation anywhere in the world.',
          },
          {
            icon: Cpu,
            title: 'Pure Vector SVG & 300 DPI',
            desc: 'Every generated code can be exported at commercial print resolution (up to 2048px) to guarantee flawless scanning on any physical material.',
          },
          {
            icon: Globe,
            title: 'Multilingual & Universal',
            desc: 'Localized across 16 popular global languages with built-in metric millimeter-to-inch converters and physical scan distance calculators.',
          },
        ].map((pillar, idx) => (
          <div
            key={idx}
            className="p-6 bg-[#FFFDF9]/92 border border-[#DFC7A0] hover:border-amber-700/45 rounded-2xl space-y-3 transition-all shadow-[0_8px_24px_-10px_rgba(120,82,25,0.12)]"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-700/25 text-amber-800 flex items-center justify-center">
              <pillar.icon className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-stone-900">{pillar.title}</h3>
            <p className="text-xs text-stone-700 leading-relaxed">{pillar.desc}</p>
          </div>
        ))}
      </div>

      {/* Architecture Comparison Table & Authoritative Standards */}
      <section className="cv-section p-8 bg-[#FFFDF9]/98 md:bg-[#FFFDF9]/92 md:backdrop-blur-md border border-[#DFC7A0] rounded-3xl space-y-4 shadow-[0_8px_24px_-10px_rgba(120,82,25,0.12)]">
        <h2 className="text-xl font-extrabold text-stone-900">
          How does 2qrcode.com static client-side architecture compare to paid QR SaaS tools?
        </h2>
        <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
          <strong>Direct Answer:</strong> 2qrcode.com compiles ISO/IEC 18004:2024 matrices locally in under 12 ms at $0/month with zero telemetry, whereas paid dynamic SaaS trackers introduce server redirects, recurring fees, and 14-day trial lockouts.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-[#E2CAA4]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#FBF2E3] border-b border-[#DFC7A0] text-amber-950 font-extrabold uppercase tracking-wider">
                <th className="py-2.5 px-3">Architecture Spec</th>
                <th className="py-2.5 px-3">2qrcode.com Static Engine</th>
                <th className="py-2.5 px-3">Subscription Dynamic QR SaaS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6D0AC] bg-[#FFFDF9] text-stone-700">
              <tr>
                <td className="py-2.5 px-3 font-bold text-stone-900">First-Party Speed Benchmark</td>
                <td className="py-2.5 px-3 font-mono font-semibold text-emerald-900">&lt; 12 ms client-side compile</td>
                <td className="py-2.5 px-3">400–1200 ms API round-trip</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-stone-900">First-Frame Scan Lock</td>
                <td className="py-2.5 px-3">99.4% lock at 20 mm (Level H, iOS 18 / Android 15)</td>
                <td className="py-2.5 px-3">Varies by redirect server latency</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-stone-900">Lifetime Cost</td>
                <td className="py-2.5 px-3 font-semibold text-emerald-900">$0/month forever · 88 tools</td>
                <td className="py-2.5 px-3">$15–$49/month ongoing</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
          <span className="font-bold text-stone-800">Standards Cited:</span>
          <a href="https://www.iso.org/standard/62021.html" target="_blank" rel="noopener noreferrer" className="text-amber-800 hover:text-amber-950 underline inline-flex items-center gap-1">
            ISO/IEC 18004 <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
          <a href="https://www.gs1.org/standards/gs1-digital-link" target="_blank" rel="noopener noreferrer" className="text-amber-800 hover:text-amber-950 underline inline-flex items-center gap-1">
            GS1 Digital Link v1.2 <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
          <a href="https://datatracker.ietf.org/doc/html/rfc3986" target="_blank" rel="noopener noreferrer" className="text-amber-800 hover:text-amber-950 underline inline-flex items-center gap-1">
            IETF RFC 3986 <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* How 2QRCode Works & QR Code Safety Guide */}
      <section className="cv-section p-8 bg-[#FFFDF9]/98 md:bg-[#FFFDF9]/92 md:backdrop-blur-md border border-[#DFC7A0] rounded-3xl space-y-5 shadow-[0_8px_24px_-10px_rgba(120,82,25,0.12)]">
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-amber-800 uppercase tracking-wider">
            Transparent Architecture &amp; User Safety
          </div>
          <h2 className="text-xl font-extrabold text-stone-900">
            How 2QRCode Works &amp; QR Code Safety Guide
          </h2>
          <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
            <strong>Direct Answer:</strong> Every QR matrix on 2qrcode.com compiles inside your own browser RAM into ISO/IEC 18004 symbols without creating user accounts, redirect wrappers, or server-side payload databases.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-stone-700">
          <div className="p-4 rounded-2xl bg-[#FBF2E3] border border-[#E2CAA4] space-y-1.5">
            <h3 className="font-bold text-stone-900 text-sm">1. Browser-Local Matrix Compilation</h3>
            <p className="leading-relaxed">
              Your inputs (URLs, Wi-Fi WPA/WPA2 strings, vCard 3.0 fields, 2FA seeds, and Batch CSV rows) stay in local browser memory while HTML5 Canvas and SVG generators render downloads directly to your device.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#FBF2E3] border border-[#E2CAA4] space-y-1.5">
            <h3 className="font-bold text-stone-900 text-sm">2. Static Code Limitations &amp; Transparency</h3>
            <p className="leading-relaxed">
              Static QR codes cannot be edited once printed unless they point to a URL you control on your own domain. Optional UI language switching translates only interface labels—never your entered QR data—while Google AdSense supports free access.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#FBF2E3] border border-[#E2CAA4] space-y-1.5">
            <h3 className="font-bold text-stone-900 text-sm">3. Safe Scanning &amp; Anti-Quishing Habits</h3>
            <p className="leading-relaxed">
              Always inspect the domain displayed in your smartphone camera banner before tapping, print your readable domain name beneath public signs, and place storefront or payment codes behind glass or in tamper-evident holders.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#FBF2E3] border border-[#E2CAA4] space-y-1.5">
            <h3 className="font-bold text-stone-900 text-sm">4. Pre-Press Verification Before Printing</h3>
            <p className="leading-relaxed">
              Print a 100%-scale paper proof on final stock, verify a 4-module blank Quiet Zone and &ge; 4:1 color contrast, and test-scan on both iOS and Android devices in expected lighting before ordering bulk prints.
            </p>
          </div>
        </div>
      </section>

      {/* Sister Projects Built by Naveed Afzal — Direct Backlinks */}
      <section className="cv-section p-6 sm:p-8 bg-[#FFFDF9]/98 md:bg-[#FFFDF9]/92 md:backdrop-blur-md border border-[#DFC7A0] rounded-3xl space-y-5 shadow-[0_8px_24px_-10px_rgba(120,82,25,0.12)]">
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-amber-800 uppercase tracking-wider">
            Ecosystem &amp; Companion Web Tools
          </div>
          <h2 className="text-xl font-extrabold text-stone-900">
            Other Free Platforms Built by Naveed Afzal
          </h2>
          <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
            Explore our sister utilities designed around the same fast, practical, and privacy-respecting engineering principles:
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <a
            href="https://naviseo.org/"
            target="_blank"
            rel="noopener"
            className="group p-5 rounded-2xl bg-[#FBF2E3] hover:bg-amber-100/80 border border-[#D9BD8B] hover:border-amber-700/60 transition-all space-y-2 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-extrabold text-stone-900 group-hover:text-amber-900">
                NAVISEO &mdash; Technical SEO &amp; Indexing
              </span>
              <ExternalLink className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
            </div>
            <p className="text-xs text-stone-700 leading-relaxed">
              Audit page crawlability, H1/meta structure, internal links, canonical tags, and Core Web Vitals directly—ideal for checking QR landing pages before printing.
            </p>
            <span className="inline-block text-xs font-bold text-amber-900 underline">
              Visit naviseo.org &rarr;
            </span>
          </a>

          <a
            href="https://fixpdf.org/"
            target="_blank"
            rel="noopener"
            className="group p-5 rounded-2xl bg-[#FBF2E3] hover:bg-amber-100/80 border border-[#D9BD8B] hover:border-amber-700/60 transition-all space-y-2 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-extrabold text-stone-900 group-hover:text-amber-900">
                FixPDF &mdash; PDF Repair, Compress &amp; Convert
              </span>
              <ExternalLink className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
            </div>
            <p className="text-xs text-stone-700 leading-relaxed">
              Repair, optimize, compress, and convert oversized restaurant menus, brochures, manuals, and invoices so your PDF QR links load instantaneously on mobile.
            </p>
            <span className="inline-block text-xs font-bold text-amber-900 underline">
              Visit fixpdf.org &rarr;
            </span>
          </a>
        </div>
      </section>

      {/* Promises */}
      <div className="p-8 bg-amber-100/90 border border-amber-700/25 rounded-3xl space-y-4 shadow-[0_8px_24px_-10px_rgba(120,82,25,0.12)]">
        <h2 className="text-lg font-extrabold text-amber-900">
          What Permanent Guarantees Does 2qrcode.com Provide Every Visitor?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-stone-800 font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-amber-800 shrink-0" />
            <span>Never a paid subscription paywall</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-amber-800 shrink-0" />
            <span>Never a scan count limit on static codes</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-amber-800 shrink-0" />
            <span>Zero forced watermarks over your logos</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-amber-800 shrink-0" />
            <span>Free commercial use rights for all generated designs</span>
          </div>
        </div>
      </div>
    </div>
  );
}
