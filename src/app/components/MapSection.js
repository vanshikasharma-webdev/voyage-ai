
"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const TravelMap = dynamic(
  () => import("./TravelMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[450px] items-center justify-center rounded-2xl bg-[#111722] text-[#D6AD60]">
        Loading map...
      </div>
    ),
  }
);

export default function MapSection() {
  const [locations, setLocations] = useState([]);
const [destination, setDestination] = useState("");
  useEffect(() => {
    function handleLocationsUpdate(event) {
  console.log("MapSection received:", event.detail);

  setLocations(event.detail?.locations || []);
  setDestination(event.detail?.destination || "");
}

    window.addEventListener(
      "voyage-locations-updated",
      handleLocationsUpdate
    );

    return () => {
      window.removeEventListener(
        "voyage-locations-updated",
        handleLocationsUpdate
      );
    };
  }, []);

  return (
    <section className="px-6 py-24 md:px-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <p className="text-xs tracking-[0.3em] text-[#D6AD60]">
            EXPLORE THE WORLD
          </p>

          <h2 className="mt-4 text-4xl font-serif md:text-5xl">
            Discover places on the map.
          </h2>

          <p className="mt-4 text-gray-400">
            Explore destinations and discover new places for your next journey.
          </p>
        </div>

        <TravelMap
  locations={locations}
  destination={destination}
/>

        {locations.length > 0 && (
          <div className="mt-8">
            <h3 className="mb-4 font-serif text-2xl text-[#D6AD60]">
              Places in Your Itinerary
            </h3>

            <div className="grid gap-4 md:grid-cols-2">
              {locations.map((place, index) => (
                <div
                  key={`${place.name}-${index}`}
                  className="rounded-xl border border-white/10 bg-[#111722] p-5"
                >
                  <h4 className="font-semibold text-white">
                    {place.name}
                  </h4>
                  <p className="mt-2 text-sm text-gray-400">
                    {place.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
