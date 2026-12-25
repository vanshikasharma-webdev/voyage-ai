
"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import MapSection from "@/app/components/MapSection";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function DashboardTrips({ trips = [] }) {
  const [selectedTrip, setSelectedTrip] = useState(null);

  // Update map whenever a saved trip is selected
  useEffect(() => {
    if (!selectedTrip) return;

    window.dispatchEvent(
      new CustomEvent("voyage-locations-updated", {
        detail: {
          locations: selectedTrip.locations || [],
          destination: selectedTrip.destination || "",
        },
      })
    );
  }, [selectedTrip]);
  const router = useRouter();
const [deletingTripId, setDeletingTripId] = useState(null);

async function handleDeleteTrip(tripId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this saved trip?"
  );

  if (!confirmed) return;

  setDeletingTripId(tripId);

  const supabase = createClient();

  const { error } = await supabase
    .from("trips")
    .delete()
    .eq("id", tripId);

  if (error) {
    alert("Unable to delete this trip. Please try again.");
    setDeletingTripId(null);
    return;
  }

  if (selectedTrip?.id === tripId) {
    setSelectedTrip(null);
  }

  setDeletingTripId(null);
router.refresh();
}

  return (
    <section className="mt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.3em] text-[#D6AD60]">
            YOUR JOURNEYS
          </p>
          <h2 className="mt-3 font-serif text-3xl md:text-4xl">
            My Saved Trips
          </h2>
        </div>

        <span className="text-sm text-gray-400">
          {trips.length} {trips.length === 1 ? "trip" : "trips"}
        </span>
      </div>

      {trips.length === 0 ? (
        <div className="mt-7 rounded-2xl border border-dashed border-white/15 bg-[#111722] px-6 py-12 text-center">
          <span className="text-4xl">✈️</span>

          <h3 className="mt-5 font-serif text-2xl">
            Your journey starts here
          </h3>

          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-400">
            You haven't saved any trips yet. Create your first AI-powered
            travel itinerary and it will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-7 grid gap-5 md:grid-cols-2">
          {trips.map((trip) => (
            <article
              key={trip.id}
              className={`rounded-2xl border bg-[#111722] p-6 transition ${
                selectedTrip?.id === trip.id
                  ? "border-[#D6AD60]/60"
                  : "border-white/10 hover:border-[#D6AD60]/40"
              }`}
            >
              <p className="text-xs tracking-wider text-[#D6AD60]">
                SAVED JOURNEY
              </p>

              <h3 className="mt-3 font-serif text-2xl">
                {trip.destination || "Untitled Destination"}
              </h3>

              <p className="mt-3 text-sm text-gray-400">
                {trip.origin || "Origin not specified"} → {trip.destination}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-5">
                <div>
                  <p className="text-xs text-gray-500">Duration</p>
                  <p className="mt-1 text-sm text-gray-200">
                    {trip.duration || "—"} {trip.duration ? "days" : ""}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Travel Style</p>
                  <p className="mt-1 text-sm capitalize text-gray-200">
                    {trip.travel_type || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Budget</p>
                  <p className="mt-1 text-sm text-gray-200">
                    {trip.budget
                      ? `₹${Number(trip.budget).toLocaleString("en-IN")}`
                      : "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Travelers</p>
                  <p className="mt-1 text-sm text-gray-200">
                    {trip.travelers || "—"}
                  </p>
                </div>
              </div>

              <button
                onClick={() =>
                  setSelectedTrip(
                    selectedTrip?.id === trip.id ? null : trip
                  )
                }
                className="mt-6 w-full rounded-full border border-[#D6AD60]/50 px-5 py-3 text-sm font-semibold text-[#E9C987] transition hover:bg-[#D6AD60] hover:text-[#080B10]"
              >
                {selectedTrip?.id === trip.id
                  ? "Close Itinerary ↑"
                  : "View Itinerary ↗"}
              </button>
              <button
  onClick={() => handleDeleteTrip(trip.id)}
  disabled={deletingTripId === trip.id}
  className="mt-3 w-full rounded-full border border-red-500/30 px-5 py-3 text-sm text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
>
  {deletingTripId === trip.id ? "Deleting..." : "Delete Trip"}
</button>
            </article>
          ))}
        </div>
      )}

      {selectedTrip && (
        <div className="mt-10 rounded-3xl border border-[#D6AD60]/20 bg-[#111722] p-6 md:p-9">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="text-xs tracking-[0.3em] text-[#D6AD60]">
                YOUR TRAVEL PLAN
              </p>

              <h2 className="mt-3 font-serif text-3xl md:text-4xl">
                {selectedTrip.destination}
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                {selectedTrip.origin} → {selectedTrip.destination}
              </p>
            </div>

            <button
              onClick={() => setSelectedTrip(null)}
              className="rounded-full border border-white/20 px-5 py-2 text-sm text-gray-300 transition hover:border-[#D6AD60] hover:text-[#E9C987]"
            >
              Close ✕
            </button>
          </div>

          <div className="prose prose-invert mt-8 max-w-none prose-headings:font-serif prose-headings:text-[#E9C987] prose-strong:text-white prose-a:text-[#D6AD60] prose-li:marker:text-[#D6AD60]">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {typeof selectedTrip.itinerary === "string"
                ? selectedTrip.itinerary
                : JSON.stringify(selectedTrip.itinerary, null, 2)}
            </ReactMarkdown>
          </div>

          <div className="mt-10 border-t border-white/10 pt-8">
            <h3 className="mb-5 font-serif text-2xl">
              Explore Your Trip on the Map
            </h3>

            {selectedTrip.locations?.length > 0 ? (
              <MapSection />
            ) : (
              <p className="rounded-xl bg-[#080B10] p-5 text-sm text-gray-400">
                No map locations are available for this saved trip.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
