import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Lock } from 'lucide-react';
import { LoginForm } from '@/components/auth/login-form';
import { LogoMark } from '@/components/marketing/logo-mark';
import { IMAGES, SITE } from '@/content/landing';

export const metadata: Metadata = { title: 'Log in | Triyugi Narayan Mohotsav' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;

  return (
    <div className="mx-auto grid min-h-screen w-full max-w-[1440px] gap-6 p-4 lg:grid-cols-2 lg:p-6">
      <section className="flex min-h-[640px] flex-col justify-between p-2 lg:p-6">
        <header className="flex items-center justify-between border-b border-line px-2 pb-5 pt-2">
          <Link href="/" className="group inline-flex min-h-11 items-center gap-2 text-sm text-gold-soft/80 hover:text-pearl">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" strokeWidth={1.5} aria-hidden="true" />
            Back to home
          </Link>
          <div className="inline-flex items-center rounded-full border border-line bg-wine-800/70 px-3.5 py-1.5 text-xs tracking-wider text-pearl-muted" role="group" aria-label="Language">
            <span className="font-medium text-gold-pale" aria-current="true">EN</span>
            <span className="mx-2 text-line-strong" aria-hidden="true">|</span>
            <span title="Hindi is coming in a later release" className="cursor-not-allowed opacity-70">हिं</span>
          </div>
        </header>

        <div className="flex w-full flex-col items-center justify-center py-8">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <LogoMark />
            <span className="font-serif text-xl text-pearl">{SITE.name}</span>
          </div>

          <LoginForm reason={reason} />

          <p className="mt-6 max-w-[420px] text-center text-xs font-light leading-relaxed text-pearl-muted/80">
            Invited as a guest? Use the personal link sent to you on WhatsApp or email to view your
            invitation and RSVP.
          </p>
        </div>

        <footer className="flex flex-col items-center justify-between gap-3 border-t border-line pb-2 pt-4 text-xs text-pearl-muted/80 sm:flex-row">
          <nav aria-label="Legal" className="flex items-center gap-5 whitespace-nowrap">
            <Link href="/privacy" className="hover:text-gold-pale">Privacy</Link>
            <span className="text-gold/30" aria-hidden="true">•</span>
            <Link href="/terms" className="hover:text-gold-pale">Terms</Link>
            <span className="text-gold/30" aria-hidden="true">•</span>
            <Link href="/contact" className="hover:text-gold-pale">Contact</Link>
          </nav>
          <div className="flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-gold/70" strokeWidth={1.5} aria-hidden="true" />
            <span className="tracking-wide">Private and encrypted</span>
          </div>
        </footer>
      </section>

      <section className="relative hidden min-h-[720px] flex-col justify-end overflow-hidden rounded-3xl border border-line shadow-2xl lg:flex">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={IMAGES.hero} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#14060b] via-[#240e16]/65 to-black/25" />
        <div className="relative z-10 p-10 text-white lg:p-14">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-black/40 backdrop-blur-md">
            <span className="pl-0.5 font-serif text-2xl tracking-widest text-gold-pale">TNM</span>
          </div>
          <div className="max-w-md space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-gold-soft/80">Private wedding management</p>
            <h2 className="font-serif text-4xl leading-snug tracking-tight text-pearl">{SITE.name}</h2>
            <p className="pt-1 font-serif text-xl font-light italic tracking-wide text-gold-soft/90">
              “Every ceremony, calmly in order.”
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
