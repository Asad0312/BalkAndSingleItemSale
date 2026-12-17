"use client";

import { useEffect, useRef, useState } from "react";

type PlaceDetails = {
  formattedAddress?: string;
  addressComponents?: { longText?: string; types: string[] }[];
  fetchFields: (options: { fields: string[] }) => Promise<void>;
};

type PlaceAutocomplete = HTMLElement & {
  includedRegionCodes?: string[];
};

type PlacesLibrary = {
  PlaceAutocompleteElement: new () => PlaceAutocomplete;
};

type GoogleMapsWindow = Window & {
  google?: { maps?: { importLibrary: (name: "places") => Promise<PlacesLibrary> } };
  bulklyPlacesLibrary?: Promise<PlacesLibrary>;
};

function loadPlacesLibrary(apiKey: string, locale: string) {
  const mapsWindow = window as GoogleMapsWindow;
  if (mapsWindow.google?.maps?.importLibrary) {
    return mapsWindow.google.maps.importLibrary("places");
  }
  if (mapsWindow.bulklyPlacesLibrary) return mapsWindow.bulklyPlacesLibrary;

  mapsWindow.bulklyPlacesLibrary = new Promise<PlacesLibrary>((resolve, reject) => {
    const script = document.createElement("script");
    const params = new URLSearchParams({
      key: apiKey,
      v: "weekly",
      loading: "async",
      language: locale === "ur" ? "ur" : "en",
      region: "PK",
    });
    script.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`;
    script.async = true;
    script.onerror = () => reject(new Error("Google Maps could not load."));
    script.onload = () => {
      const importLibrary = (window as GoogleMapsWindow).google?.maps?.importLibrary;
      if (!importLibrary) {
        reject(new Error("Google Places library is unavailable."));
        return;
      }
      importLibrary("places").then(resolve, reject);
    };
    document.head.appendChild(script);
  });

  return mapsWindow.bulklyPlacesLibrary;
}

export function GoogleAddressPicker({
  apiKey,
  locale,
  onSelect,
}: {
  apiKey: string;
  locale: string;
  onSelect: (place: { address: string; city: string }) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelect);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    let disposed = false;
    let element: PlaceAutocomplete | null = null;

    loadPlacesLibrary(apiKey, locale)
      .then(({ PlaceAutocompleteElement }) => {
        if (disposed || !hostRef.current) return;
        element = new PlaceAutocompleteElement();
        element.setAttribute("placeholder", locale === "ur" ? "Google Maps سے پتہ تلاش کریں" : "Search your address on Google Maps");
        element.setAttribute("aria-label", locale === "ur" ? "Google Maps address search" : "Google Maps address search");
        element.includedRegionCodes = ["pk"];
        element.style.display = "block";
        element.style.width = "100%";

        element.addEventListener("gmp-select", async (event: Event) => {
          const prediction = (event as Event & {
            placePrediction?: { toPlace: () => PlaceDetails };
          }).placePrediction;
          if (!prediction) return;

          try {
            const place = prediction.toPlace();
            await place.fetchFields({ fields: ["formattedAddress", "addressComponents"] });
            const components = place.addressComponents ?? [];
            const city =
              components.find((item) => item.types.includes("locality"))?.longText ??
              components.find((item) => item.types.includes("postal_town"))?.longText ??
              components.find((item) => item.types.includes("administrative_area_level_2"))?.longText ??
              "";
            onSelectRef.current({ address: place.formattedAddress ?? "", city });
          } catch {
            setStatus("error");
          }
        });

        hostRef.current.replaceChildren(element);
        setStatus("ready");
      })
      .catch(() => {
        if (!disposed) setStatus("error");
      });

    return () => {
      disposed = true;
      element?.remove();
    };
  }, [apiKey, locale]);

  return (
    <div>
      <div ref={hostRef} className="min-h-12 rounded-2xl" />
      {status === "loading" && <p className="mt-1 text-[10px] text-muted">Google Maps load ho raha hai…</p>}
      {status === "error" && <p className="mt-1 text-[10px] text-rose">Google Maps address search load nahi hua. Address neeche khud bhi likh sakte hain.</p>}
    </div>
  );
}
