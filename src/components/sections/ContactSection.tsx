import { Container, Head, Section } from "../ui";
import { AshramaMapEmbed } from "../AshramaMapEmbed";
import { SITE } from "@/lib/site";
import type { SiteContentMap } from "@/lib/site-content";

export function ContactSection({ content }: { content?: Partial<SiteContentMap> } = {}) {
  const phone = content?.contactPhone || `+91 ${SITE.phone}`;
  const rawPhone = phone.replace(/[^0-9]/g, "").slice(-10) || SITE.phone;
  const whatsappUrl = content?.socialWhatsapp || `https://wa.me/${SITE.whatsapp}`;
  const email = content?.contactEmail || SITE.email;
  const address = content?.contactAddress || SITE.address;
  const hours = content?.contactHours || SITE.visitingHours;
  const mapsUrl = content?.googleMapsUrl || SITE.mapsUrl;

  return (
    <Section id="contact" tone="cream" className="py-12 md:py-16">
      <Container>
        <Head
          eyebrow="Meet Our 25 Children · ಪವಿತ್ರ ಸೇವೆ"
          title="Our Doors Are Always Open"
          lead="A child's innocent smile is waiting for you in Bengaluru. Come sit with our 25 boys, share a warm meal in our dining hall, or celebrate your family's special day. When you visit Janaseva, you are welcomed as family."
        />

        {/* 3 Contact Cards */}
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3 w-full min-w-0 mt-8">
          <li className="min-w-0">
            <a
              href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
              className="focus-ring flex h-full flex-col justify-between rounded-2xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-saffron"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-teal-100 text-teal-900">
                    <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M20 15.5c-1.2 0-2.4-.2-3.6-.6-.3-.1-.7 0-1 .2l-2.2 2.2c-2.8-1.4-5.1-3.8-6.6-6.6l2.2-2.2c.3-.3.4-.7.2-1-.4-1.1-.6-2.3-.6-3.5 0-.6-.4-1-1-1H4c-.6 0-1 .4-1 1 0 9.4 7.6 17 17 17 .6 0 1-.4 1-1v-3.5c0-.6-.4-1-1-1z" />
                    </svg>
                  </span>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-teal-900/50">
                      Direct Telephone
                    </span>
                    <span className="block font-display text-base font-bold text-teal-900">
                      {phone}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-teal-950/70 leading-relaxed">
                  Speak directly with an Ashrama caregiver or trustee.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-teal-900/5">
                <span className="text-xs font-bold text-saffron-dark inline-flex items-center gap-1">
                  Call Now →
                </span>
              </div>
            </a>
          </li>

          <li className="min-w-0">
            <a
              href={whatsappUrl.startsWith("http") ? whatsappUrl : `https://wa.me/${whatsappUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring flex h-full flex-col justify-between rounded-2xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-saffron"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
                    <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67ZM8.53 7.33C8.37 7.33 8.1 7.39 7.87 7.64C7.65 7.89 7 8.5 7 9.71C7 10.93 7.89 12.1 8 12.27C8.14 12.44 9.76 14.94 12.25 16C12.84 16.27 13.3 16.42 13.66 16.53C14.25 16.72 14.79 16.69 15.22 16.63C15.7 16.56 16.68 16.03 16.89 15.45C17.1 14.87 17.1 14.38 17.04 14.27C16.97 14.17 16.81 14.11 16.56 14C16.31 13.86 15.09 13.26 14.87 13.18C14.64 13.1 14.5 13.06 14.31 13.3C14.15 13.55 13.67 14.11 13.53 14.27C13.38 14.44 13.24 14.46 13 14.34C12.74 14.21 11.94 13.95 11 13.11C10.26 12.45 9.77 11.64 9.62 11.39C9.5 11.15 9.61 11 9.73 10.89C9.84 10.78 10 10.6 10.1 10.45C10.23 10.31 10.27 10.2 10.35 10.04C10.43 9.87 10.39 9.73 10.33 9.61C10.27 9.5 9.77 8.26 9.56 7.77C9.36 7.29 9.16 7.35 9 7.34C8.86 7.34 8.7 7.33 8.53 7.33Z" />
                    </svg>
                  </span>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-teal-900/50">
                      WhatsApp Seva
                    </span>
                    <span className="block font-display text-base font-bold text-teal-900">
                      +91 {rawPhone}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-teal-950/70 leading-relaxed">
                  Instant visit coordination, photos of the boys, and guidance.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-teal-900/5">
                <span className="text-xs font-bold text-saffron-dark inline-flex items-center gap-1">
                  Message on WhatsApp →
                </span>
              </div>
            </a>
          </li>

          <li className="min-w-0">
            <a
              href={`mailto:${email}`}
              className="focus-ring flex h-full flex-col justify-between rounded-2xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-saffron"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gold/20 text-teal-950">
                    <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                    </svg>
                  </span>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-teal-900/50">
                      Official Email
                    </span>
                    <span className="block font-display text-base font-bold text-teal-900 break-all">
                      {email}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-teal-950/70 leading-relaxed">
                  CSR proposals, 80G tax receipt inquiries, and official updates.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-teal-900/5">
                <span className="text-xs font-bold text-saffron-dark inline-flex items-center gap-1">
                  Write to Us →
                </span>
              </div>
            </a>
          </li>
        </ul>

        {/* ── CLEAN, WARM ASHRAMA CAMPUS CARD (NO BROKEN/EXTRA MAP IFRAME) ── */}
        <div className="mt-8 rounded-3xl bg-teal-950 p-6 sm:p-8 text-white shadow-xl border border-teal-800">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-gold/20 px-3 py-1 text-xs font-bold text-gold mb-3">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Visit Us in Bangalore</span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Janaseva Ashrama Campus
              </h3>

              <p className="mt-3 text-sm text-white/90 leading-relaxed">
                <strong>Campus Address:</strong><br />
                {address}
              </p>

              <div className="mt-3 space-y-1.5 text-xs text-white/75">
                <p>
                  <strong>Visiting Hours:</strong> {hours}
                </p>
                <p>
                  <strong>Google Maps Plus Code:</strong>{" "}
                  <span className="font-mono font-bold text-gold">{SITE.mapsPlusCodeShort}</span>{" "}
                  <span className="text-white/60">({SITE.mapsRating.ratingValue} ★ · {SITE.mapsRating.reviewCount} reviews)</span>
                </p>
                <p>
                  <strong>Landmarks:</strong> Near Govt School, Jayanagar Housing Society Layout, Turahalli, Subramanyapura, South Bengaluru.
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-emerald-300 border border-white/10">
                  ✓ 100% Direct to 25 Boys
                </span>
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-gold border border-white/10">
                  ✓ Form 10AC 80G Tax-Exempt
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur flex flex-col justify-between gap-4">
              <div>
                <h4 className="font-display text-lg font-bold text-gold">
                  Warm Welcome &amp; Peaceful Routine
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-white/85">
                  The boys love meeting visitors and sharing moments of joy! We kindly request a prior call or WhatsApp message 24 hours ahead so our kitchen can prepare fresh tea and welcome your family warmly without disrupting the children&apos;s studies.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/15">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-xs font-bold text-teal-950 transition hover:bg-gold/90 shadow cursor-pointer font-bold"
                >
                  <svg className="h-4 w-4 fill-current text-teal-950" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                  </svg>
                  <span>Open in Google Maps</span>
                </a>

                <a
                  href={whatsappUrl.startsWith("http") ? `${whatsappUrl}?text=${encodeURIComponent("Hello, I would like to schedule a visit to Janaseva Ashrama to meet the children.")}` : `https://wa.me/${whatsappUrl}?text=${encodeURIComponent("Hello, I would like to schedule a visit to Janaseva Ashrama to meet the children.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
                >
                  Schedule Visit on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ── INTERACTIVE GOOGLE MAPS EMBED, DIRECTIONS & 4.8★ REVIEWS BRIDGE ── */}
        <div className="mt-6">
          <AshramaMapEmbed
            id="map"
            embedUrl={content?.googleMapsEmbedUrl}
            mapsUrl={mapsUrl}
            address={address}
            hours={hours}
            variant="full"
          />
        </div>
      </Container>
    </Section>
  );
}
