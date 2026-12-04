import Link from "next/link";
import { Logo } from "./Logo";
import { SITE } from "@/lib/site";
import { BANGALORE_LOCALITIES } from "@/lib/locations-data";

export function SiteFooter() {
  return (
    <footer className="bg-teal-950 px-4 sm:px-6 lg:px-8 pt-10 pb-28 md:py-14 text-sm text-white/80 no-print w-full max-w-full overflow-hidden border-t border-teal-900/40">
      <div className="mx-auto grid grid-cols-1 max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10 w-full min-w-0">
        {/* Col 1: Ashrama Mission & Trust */}
        <div className="space-y-3">
          <Logo light />
          <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
            A loving residential home nurturing 25 boys in Bengaluru with motherly care, nutritious meals, schooling, and childhood dignity.
          </p>
          <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10 text-xs space-y-1">
            <p className="font-bold text-white text-xs">
              {SITE.legalName}
            </p>
            <p className="text-[11px] text-gold font-mono">
              PAN: {SITE.pan} · Form 10AC 80G
            </p>
            <p className="text-[11px] text-emerald-400 font-medium">
              ✓ JJ Act Child Care Home: KA18CH0242
            </p>
          </div>
        </div>

        {/* Col 2: Giving & Seva */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gold mb-3">Giving &amp; Seva</p>
          <ul className="space-y-2.5 text-xs text-white/85">
            <li>
              <Link href="/#official-tiers" className="hover:text-gold transition font-medium flex items-center gap-1.5">
                <span>🍲</span> Sponsor Daily Meals (Annadana)
              </Link>
            </li>
            <li>
              <Link href="/celebrate-special-day" className="hover:text-gold transition font-medium flex items-center gap-1.5">
                <span>🎂</span> Celebrate Birthday / Special Day
              </Link>
            </li>
            <li>
              <Link href="/impact" className="hover:text-gold transition font-medium flex items-center gap-1.5">
                <span>🛒</span> Daily Needs &amp; Giving Basket
              </Link>
            </li>
            <li>
              <Link href="/supporter-form" className="hover:text-gold transition font-medium flex items-center gap-1.5">
                <span>📋</span> Official Supporter Form
              </Link>
            </li>
            <li>
              <Link href="/recurring-giving" className="hover:text-gold transition font-medium flex items-center gap-1.5">
                <span>❤️</span> Monthly Regular Giving
              </Link>
            </li>
            <li>
              <Link href="/stories/sponsor-meals-orphanage-bangalore-guide" className="hover:text-gold transition font-medium flex items-center gap-1.5">
                <span>📖</span> Meal Sponsor &amp; Annadana Guide
              </Link>
            </li>
            <li>
              <Link href="/stories" className="hover:text-gold transition font-medium flex items-center gap-1.5">
                <span>✨</span> Stories of Hope &amp; Impact
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3: Transparency & Trust */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gold mb-3">Trust &amp; Governance</p>
          <ul className="space-y-2.5 text-xs text-white/85">
            <li>
              <Link href="/transparency" className="hover:text-gold transition font-medium flex items-center gap-1.5">
                <span>🛡️</span> Transparency &amp; 80G Approval
              </Link>
            </li>
            <li>
              <Link href="/campus" className="hover:text-gold transition font-medium flex items-center gap-1.5">
                <span>🏛️</span> About Us &amp; Campus (25 Boys)
              </Link>
            </li>
            <li>
              <Link href="/janaseva-crew" className="hover:text-gold transition font-medium flex items-center gap-1.5">
                <span>🤝</span> Volunteer (Janaseva Crew)
              </Link>
            </li>
            <li>
              <Link href="/privacy-policy" className="hover:text-gold transition font-medium flex items-center gap-1.5">
                <span>📜</span> Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms-and-conditions" className="hover:text-gold transition font-medium flex items-center gap-1.5">
                <span>⚖️</span> Terms &amp; Refund Policy
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 4: Visit & Connect */}
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-gold">Visit &amp; Connect</p>
          
          <div className="space-y-2 text-xs">
            <a href={`tel:${SITE.phoneIntl}`} className="flex items-center gap-2 hover:text-gold transition font-semibold text-white">
              <svg className="h-4 w-4 fill-current text-gold shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 15.5c-1.2 0-2.4-.2-3.6-.6-.3-.1-.7 0-1 .2l-2.2 2.2c-2.8-1.4-5.1-3.8-6.6-6.6l2.2-2.2c.3-.3.4-.7.2-1-.4-1.1-.6-2.3-.6-3.5 0-.6-.4-1-1-1H4c-.6 0-1 .4-1 1 0 9.4 7.6 17 17 17 .6 0 1-.4 1-1v-3.5c0-.6-.4-1-1-1z" />
              </svg>
              <span>+91 {SITE.phone}</span>
            </a>

            <a href={`mailto:${SITE.email}`} className="flex items-center gap-2 hover:text-gold transition break-all">
              <svg className="h-4 w-4 fill-current text-gold shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
              </svg>
              <span>{SITE.email}</span>
            </a>

            <div className="pt-1 text-white/80 leading-relaxed space-y-1">
              <p className="flex items-start gap-2">
                <svg className="h-4 w-4 fill-current text-gold shrink-0 mt-0.5" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                </svg>
                <a
                  href={SITE.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold transition-colors inline-block"
                  title="Open Ashrama location in Google Maps"
                >
                  <strong>Ashrama:</strong> {SITE.address}
                </a>
              </p>
              <p className="text-[11px] text-gold/80 pl-6">
                Visiting: 10:00 AM – 6:00 PM (Prior notice requested)
              </p>
              <p className="text-[11px] pl-6">
                <Link href="/contact#map" className="text-emerald-300 underline underline-offset-2 hover:text-gold transition">
                  Interactive Map &amp; Directions ({SITE.mapsPlusCodeShort} · {SITE.mapsRating.ratingValue} ★) →
                </Link>
              </p>
            </div>
          </div>

          {/* Social Icons row */}
          <div className="pt-1 flex items-center gap-2">
            <a
              href={`https://wa.me/${SITE.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#25D366] text-white transition hover:opacity-90"
              aria-label="WhatsApp"
              title="WhatsApp"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67ZM8.53 7.33C8.37 7.33 8.1 7.39 7.87 7.64C7.65 7.89 7 8.5 7 9.71C7 10.93 7.89 12.1 8 12.27C8.14 12.44 9.76 14.94 12.25 16C12.84 16.27 13.3 16.42 13.66 16.53C14.25 16.72 14.79 16.69 15.22 16.63C15.7 16.56 16.68 16.03 16.89 15.45C17.1 14.87 17.1 14.38 17.04 14.27C16.97 14.17 16.81 14.11 16.56 14C16.31 13.86 15.09 13.26 14.87 13.18C14.64 13.1 14.5 13.06 14.31 13.3C14.15 13.55 13.67 14.11 13.53 14.27C13.38 14.44 13.24 14.46 13 14.34C12.74 14.21 11.94 13.95 11 13.11C10.26 12.45 9.77 11.64 9.62 11.39C9.5 11.15 9.61 11 9.73 10.89C9.84 10.78 10 10.6 10.1 10.45C10.23 10.31 10.27 10.2 10.35 10.04C10.43 9.87 10.39 9.73 10.33 9.61C10.27 9.5 9.77 8.26 9.56 7.77C9.36 7.29 9.16 7.35 9 7.34C8.86 7.34 8.7 7.33 8.53 7.33Z" />
              </svg>
            </a>

            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E1306C] text-white transition hover:opacity-90"
              aria-label="Instagram"
              title="Instagram"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
            </a>

            <a
              href={SITE.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1877F2] text-white transition hover:opacity-90"
              aria-label="Facebook"
              title="Facebook"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </a>

            <a
              href={SITE.twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F1419] text-white transition hover:opacity-90 ring-1 ring-white/10"
              aria-label="X (Twitter)"
              title="X (Twitter)"
            >
              <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* ── BENGALURU LOCALITY DIRECTORY & COMMUNITY SEVA HUBS ── */}
      <div className="mx-auto mt-10 pt-8 border-t border-teal-900/60 max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <Link
              href="/orphanage-bangalore"
              className="text-xs font-bold uppercase tracking-wider text-gold hover:text-white transition inline-flex items-center gap-1.5"
            >
              <span>📍</span> Orphanage Near You · Bengaluru Locality Hubs
              <span className="text-[10px] text-teal-300 lowercase tracking-normal font-medium">→ view citywide guide</span>
            </Link>
            <p className="text-[11px] text-white/65 mt-0.5">
              Serving 25 resident boys in Turahalli, Bengaluru. Visit in person or sponsor Annadana meals from your neighbourhood.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <Link
              href="/orphanage-bangalore"
              className="rounded-full bg-white/10 hover:bg-white/20 px-3 py-1 text-[11px] font-semibold text-gold transition"
            >
              Bangalore Orphanage Directory →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 text-xs">
          {BANGALORE_LOCALITIES.map((loc) => (
            <Link
              key={loc.slug}
              href={`/orphanage-bangalore/${loc.slug}`}
              className="rounded-lg bg-white/5 hover:bg-white/10 p-2.5 text-white/80 hover:text-gold transition border border-white/5 flex flex-col justify-center"
              title={`Janaseva Ashrama Orphanage near ${loc.name}, Bangalore`}
            >
              <span className="font-semibold text-white/95 leading-snug">{loc.name}</span>
              <span className="text-[10px] text-white/55 truncate mt-0.5">{loc.distanceKm}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-7xl border-t border-white/10 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/60">
        <p suppressHydrationWarning>
          &copy; {new Date().getFullYear()} Janaseva Ashrama ({SITE.legalName}). All rights reserved.
        </p>
        <p className="text-[11px] text-white/50">
          Bengaluru, Karnataka · 100% Direct Allocation to 25 Children · Form 10AC 80G Tax Benefit
        </p>
      </div>
    </footer>
  );
}
