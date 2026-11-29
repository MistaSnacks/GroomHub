"use client";

import { useId, useState } from "react";
import { MapPin } from "@phosphor-icons/react/dist/ssr";

export function ProfileMap({ lat, lng, name, address }: {
  lat: number;
  lng: number;
  name: string;
  address: string;
}) {
  const id = useId();
  const [showMap, setShowMap] = useState(false);

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-border">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-surface p-4">
        <p className="flex items-center gap-2 text-sm text-brand-primary">
          <MapPin weight="fill" className="h-5 w-5 shrink-0" aria-hidden="true" />
          {address}
        </p>
        <button
          type="button"
          aria-expanded={showMap}
          aria-controls={id}
          onClick={() => setShowMap(!showMap)}
          className="min-h-11 rounded-full border border-border bg-white px-4 text-sm font-semibold text-brand-primary hover:border-brand-primary"
        >
          {showMap ? "Hide map" : "Load Google Maps"}
        </button>
      </div>
      <div id={id} hidden={!showMap}>
        {showMap && (
          <iframe
            className="block h-[200px] w-full border-0"
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`}
            title={`Map for ${name}`}
            allowFullScreen
          />
        )}
      </div>
    </div>
  );
}
