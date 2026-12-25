
"use client";

import { useEffect, useState } from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";

import L from "leaflet";

const customIcon = L.divIcon({
  html: `
    <div style="
      font-size: 30px;
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      filter: drop-shadow(1px 2px 3px rgba(0,0,0,0.5));
    ">
      📍
    </div>
  `,
  className: "",
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});


function MapUpdater({ locations }) {
  const map = useMap();

  useEffect(() => {
    if (!locations || locations.length === 0) {
      return;
    }

    map.invalidateSize();

    if (locations.length === 1) {
      map.setView(
        [locations[0].lat, locations[0].lon],
        14,
        { animate: true }
      );
    } else {
      const bounds = L.latLngBounds(
        locations.map((place) => [
          place.lat,
          place.lon,
        ])
      );

      map.fitBounds(bounds, {
        padding: [60, 60],
        maxZoom: 14,
        animate: true,
      });
    }
  }, [locations, map]);

  return null;
}


export default function TravelMap({ locations = [], destination = "" }) {
  const [mapLocations, setMapLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!locations.length) {
      setMapLocations([]);
      return;
    }

    let cancelled = false;

    async function geocodePlaces() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/geocode", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    locations,
    destination,
  }),
});

        const data = await response.json();
        console.log("Geocoding API status:", response.status);
        console.log("Geocoding API response:", data);
        console.log(
  "Mapped coordinates:",
  JSON.stringify(data.locations, null, 2)
);

        if (!response.ok) {
          throw new Error(data.error || "Unable to locate places.");
        }

        if (!cancelled) {
          setMapLocations(data.locations || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load map locations.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    geocodePlaces();

    return () => {
      cancelled = true;
    };
   }, [locations, destination]);

  const defaultPosition = [26.9124, 75.7873];

  const center =
    mapLocations.length > 0
      ? [mapLocations[0].lat, mapLocations[0].lon]
      : defaultPosition;

  return (
    <div>
      {loading && (
        <p className="mb-3 text-center text-sm text-[#D6AD60]">
          Finding your destinations on the map...
        </p>
      )}

      {error && (
        <p className="mb-3 text-center text-sm text-red-400">
          {error}
        </p>
      )}

      {!loading && locations.length > 0 && mapLocations.length === 0 && !error && (
        <p className="mb-3 text-center text-sm text-gray-400">
          No map locations found. Please try again.
        </p>
      )}

      <div className="h-[450px] w-full overflow-hidden rounded-2xl border border-[#D6AD60]/20">
        <MapContainer
          center={center}
          zoom={12}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapUpdater locations={mapLocations} />

          {mapLocations.map((place, index) => (
            <Marker
              key={`${place.name}-${index}`}
              position={[place.lat, place.lon]}
              icon={customIcon}
            >
              <Popup>
                <strong>{place.name}</strong>
                <br />
                {place.description}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {mapLocations.length > 0 && (
        <p className="mt-3 text-center text-xs text-gray-500">
          Showing {mapLocations.length} mapped places.
        </p>
      )}
    </div>
  );
}
