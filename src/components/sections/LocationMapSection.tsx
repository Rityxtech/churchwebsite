import { MapPin, Car, Clock, Phone, ExternalLink } from "lucide-react";
import { churchConfig } from "@/config/church.config";

export function LocationMapSection() {
  const { identity } = churchConfig;
  const { visit } = churchConfig.pages;

  const serviceOptions = visit.serviceOptions || [
    "Sunday First Service (8:00 AM)",
    "Sunday Family Worship (10:30 AM)",
  ];

  const fullAddress = `${identity.address}, ${identity.cityCountry}`;
  const mapSrc =
    visit.mapEmbedUrl ||
    `https://maps.google.com/maps?q=${encodeURIComponent(fullAddress)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const googleMapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;

  return (
    <section
      id="live-map"
      className="church-section bg-[var(--church-secondary)]/45 border-t border-[var(--church-border)]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="church-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-lg">
          <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--church-accent)]">
                Directions &amp; Parking
              </p>
              <h2 className="font-heading text-2xl font-bold">Find Our Campus</h2>

              <div className="space-y-3 text-xs sm:text-sm pt-1">
                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="w-4 h-4 text-[var(--church-accent)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">Address</p>
                    <p className="text-[var(--church-muted)]">{fullAddress}</p>
                  </div>
                </div>

                {visit.parkingInfo && (
                  <div className="flex items-start gap-2.5">
                    <Car
                      className="w-4 h-4 text-[var(--church-accent)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold">Guest Parking</p>
                      <p className="text-[var(--church-muted)]">{visit.parkingInfo}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2.5">
                  <Clock
                    className="w-4 h-4 text-[var(--church-accent)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">Service Times</p>
                    <p className="text-[var(--church-muted)]">
                      {serviceOptions.join(" • ")}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone
                    className="w-4 h-4 text-[var(--church-accent)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">Need Help Finding Us?</p>
                    <p className="text-[var(--church-muted)]">{identity.phone}</p>
                  </div>
                </div>
              </div>
            </div>

            <a
              href={googleMapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="church-btn-primary px-5 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              Open in Google Maps
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="lg:col-span-7 min-h-[280px] sm:min-h-[340px] bg-[var(--church-secondary)]">
            <iframe
              title={`Map of ${identity.name}`}
              src={mapSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full min-h-[280px] sm:min-h-[340px] border-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
