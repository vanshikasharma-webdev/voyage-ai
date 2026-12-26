"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { createClient } from "@/lib/supabase/client";

const PENDING_TRIP_KEY = "voyage-pending-trip";
const PLANNER_REDIRECT = "/?resumeTrip=1#planner";

const DURATION_AVG_DAYS = {
  "2-3 Days": 2.5,
  "4-5 Days": 4.5,
  "6-7 Days": 6.5,
  "8-10 Days": 9,
  "10+ Days": 12,
};

const QUICK_DESTINATIONS = [
  "Kashmir",
  "Manali",
  "Goa",
  "Jaipur",
  "Kerala",
];

const QUICK_PRESETS = [
  {
    label: "Kashmir Escape",
    origin: "Delhi",
    destination: "Kashmir",
    budget: "50000",
    duration: "4-5 Days",
    travelType: "Couple Getaway",
    travelers: "2",
  },
  {
    label: "Goa Beach Break",
    origin: "Mumbai",
    destination: "Goa",
    budget: "35000",
    duration: "2-3 Days",
    travelType: "Friends Trip",
    travelers: "4",
  },
  {
    label: "Rajasthan Heritage",
    origin: "Delhi",
    destination: "Jaipur",
    budget: "25000",
    duration: "2-3 Days",
    travelType: "Family Vacation",
    travelers: "3",
  },
];

function printItinerary({
  origin,
  destination,
  budget,
  duration,
  travelType,
  travelers,
}) {
  const section = document.querySelector(".print-itinerary");

  if (!section) return;

  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    alert("Please allow pop-ups to print your itinerary.");
    return;
  }

  const escapeHTML = (value) =>
    String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[char]);

  const content = section.cloneNode(true);
  content.querySelector(".no-print")?.remove();

  const tripHeader = `
    <header class="trip-header">
      <p class="brand">✦ VOYAGE <span>AI</span></p>
      <p class="tagline">YOUR JOURNEY, REIMAGINED</p>
      <h1>${escapeHTML(destination)}</h1>
      <p class="subtitle">Your Personalized Travel Itinerary</p>

      <div class="trip-details">
        <div><span>FROM</span><strong>${escapeHTML(origin)}</strong></div>
        <div><span>DESTINATION</span><strong>${escapeHTML(destination)}</strong></div>
        <div><span>GROUP BUDGET</span><strong>₹${escapeHTML(budget)}</strong></div>
        <div><span>DURATION</span><strong>${escapeHTML(duration)}</strong></div>
        <div><span>TRAVEL STYLE</span><strong>${escapeHTML(travelType)}</strong></div>
        <div><span>TRAVELLERS</span><strong>${escapeHTML(travelers)}</strong></div>
      </div>
      <hr />
    </header>
  `;

  content.insertAdjacentHTML("afterbegin", tripHeader);

  const styles = Array.from(
    document.querySelectorAll('link[rel="stylesheet"], style')
  )
    .map((element) => element.outerHTML)
    .join("\n");

  printWindow.document.open();

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>VOYAGE AI - ${escapeHTML(destination)} Itinerary</title>
        <base href="${window.location.origin}/">
        ${styles}

        <style>
          @page {
            size: A4;
            margin: 18mm 15mm 20mm;

            @bottom-center {
              content: "VOYAGE AI  •  Page " counter(page) " of " counter(pages);
              font-size: 9px;
              color: #777;
            }
          }

          body {
            background: white !important;
            color: #222 !important;
            font-family: Arial, sans-serif;
            font-size: 11pt;
            line-height: 1.65;
          }

          .print-itinerary {
            width: 100%;
            margin: 0;
            padding: 0;
            border: none;
            background: white !important;
            color: #222 !important;
          }

          .trip-header {
            margin-bottom: 28px;
            padding-bottom: 20px;
          }

          .brand {
            color: #b58b42 !important;
            font-size: 23px;
            font-weight: bold;
            letter-spacing: 3px;
            margin: 0;
          }

          .brand span {
            color: #222 !important;
          }

          .tagline {
            color: #888 !important;
            font-size: 9px;
            letter-spacing: 3px;
            margin: 5px 0 22px;
          }

          .trip-header h1 {
            font-size: 32px;
            margin: 0;
            color: #222 !important;
          }

          .subtitle {
            color: #777 !important;
            margin: 5px 0 20px;
          }

          .trip-details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 14px;
            padding: 18px;
            background: #f7f5f0 !important;
            border: 1px solid #e5dccb;
            border-radius: 8px;
          }

          .trip-details div {
            display: flex;
            flex-direction: column;
          }

          .trip-details span {
            font-size: 8px;
            letter-spacing: 1px;
            color: #98743c !important;
          }

          .trip-details strong {
            font-size: 11px;
            color: #222 !important;
          }

          .trip-header hr {
            margin-top: 24px;
            border: 0;
            border-top: 1px solid #ddd;
          }

          .print-itinerary * {
            box-shadow: none !important;
          }

          .print-itinerary h1,
          .print-itinerary h2,
          .print-itinerary h3 {
            color: #98743c !important;
            break-after: avoid;
          }

          .print-itinerary p,
          .print-itinerary li {
            color: #333 !important;
          }

          .print-itinerary table {
            width: 100%;
            border-collapse: collapse;
          }

          .print-itinerary th,
          .print-itinerary td {
            padding: 8px;
            border: 1px solid #ddd;
          }

          .print-itinerary blockquote {
            background: #f7f5f0 !important;
          }
        </style>
      </head>

      <body>
        ${content.outerHTML}
      </body>
    </html>
  `);

  printWindow.document.close();

  printWindow.onload = async () => {
    await printWindow.document.fonts.ready;

    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 500);
  };
}

export default function TripPlannerForm({
  prefillDestination = "",
  initialTrip = null,
  onTripUpdated,
}) {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [budget, setBudget] = useState("");
  const [duration, setDuration] = useState("");
  const [travelType, setTravelType] = useState("");
  const [travelers, setTravelers] = useState("2");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [itinerary, setItinerary] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
  if (!initialTrip) return;

  setOrigin(initialTrip.origin || "");
  setDestination(initialTrip.destination || "");
  setBudget(String(initialTrip.budget ?? ""));
  setDuration(initialTrip.duration || "");
  setTravelType(initialTrip.travel_type || "");
  setTravelers(String(initialTrip.travelers || "2"));

  setItinerary("");
  setMessage("Saved trip loaded. Update details and generate a revised itinerary.");
}, [initialTrip]);

  // Restore trip details after login or signup
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("resumeTrip") !== "1") return;

    try {
      const savedTrip = sessionStorage.getItem(PENDING_TRIP_KEY);

      if (savedTrip) {
        const trip = JSON.parse(savedTrip);

        setOrigin(trip.origin || "");
        setDestination(trip.destination || "");
        setBudget(trip.budget || "");
        setDuration(trip.duration || "");
        setTravelType(trip.travelType || "");
        setTravelers(trip.travelers || "2");

        setMessage(
          "Welcome back! Your trip details have been restored. Click Generate to continue."
        );

        sessionStorage.removeItem(PENDING_TRIP_KEY);
      }
    } catch (error) {
      console.error("Unable to restore trip details:", error);
      sessionStorage.removeItem(PENDING_TRIP_KEY);
      setMessage(
        "Unable to restore your trip details. Please enter them again."
      );
    }

    // Remove the temporary query parameter but preserve the planner hash
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.hash
    );
  }, []);

  useEffect(() => {
    if (prefillDestination) {
      setDestination(prefillDestination);
    }
  }, [prefillDestination]);

  function handleApplyPreset(preset) {
    setOrigin(preset.origin);
    setDestination(preset.destination);
    setBudget(preset.budget);
    setDuration(preset.duration);
    setTravelType(preset.travelType);
    setTravelers(preset.travelers);
    setMessage(`Loaded "${preset.label}" preset. Click Generate when ready.`);
  }

  function handleClearForm() {
    setOrigin("");
    setDestination("");
    setBudget("");
    setDuration("");
    setTravelType("");
    setTravelers("2");
    setMessage("");
    setItinerary("");
    setCopied(false);
  }

  async function handleCopyItinerary() {
    if (!itinerary) return;
    try {
      await navigator.clipboard.writeText(itinerary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setMessage("Unable to copy itinerary automatically.");
    }
  }

  const numericBudget = Number(budget);
  const numericTravelers = Number(travelers);
  const perTravellerBudget =
    Number.isFinite(numericBudget) &&
    numericBudget > 0 &&
    Number.isInteger(numericTravelers) &&
    numericTravelers >= 1 &&
    numericTravelers <= 20
      ? Math.round(numericBudget / numericTravelers)
      : null;

  const avgDays = DURATION_AVG_DAYS[duration];
  const dailyGroupBudget =
    Number.isFinite(numericBudget) && numericBudget > 0 && avgDays
      ? Math.round(numericBudget / avgDays)
      : null;

  const hasAnyInput = Boolean(
    origin.trim() ||
      destination.trim() ||
      budget ||
      duration ||
      travelType ||
      itinerary
  );

  async function handleSubmit(e) {
    e.preventDefault();

    setMessage("");
    setItinerary("");
    setCopied(false);

    if (
      !origin.trim() ||
      !destination.trim() ||
      !budget ||
      !duration ||
      !travelType ||
      !travelers
    ) {
      setMessage("Please fill in all the details.");
      return;
    }

    if (!Number.isFinite(Number(budget)) || Number(budget) <= 0) {
      setMessage("Please enter a valid budget.");
      return;
    }

    if (
      !Number.isInteger(Number(travelers)) ||
      Number(travelers) < 1 ||
      Number(travelers) > 20
    ) {
      setMessage("Please enter between 1 and 20 travellers.");
      return;
    }

    setLoading(true);

    try {
      // Check whether the user is logged in
      const supabase = createClient();

      const {
  data: { user },
  error: authError,
} = await supabase.auth.getUser();

// If no user is logged in, preserve trip details and redirect to login
if (!user && authError?.name === "AuthSessionMissingError") {
  const pendingTrip = {
    origin,
    destination,
    budget,
    duration,
    travelType,
    travelers,
  };

  sessionStorage.setItem(PENDING_TRIP_KEY, JSON.stringify(pendingTrip));

  window.location.href = `/login?next=${encodeURIComponent(PLANNER_REDIRECT)}`;
  return;
}

// Handle other authentication errors
if (authError) throw authError;

// Fallback if no user exists
if (!user) {
  const pendingTrip = {
    origin,
    destination,
    budget,
    duration,
    travelType,
    travelers,
  };

  sessionStorage.setItem(PENDING_TRIP_KEY, JSON.stringify(pendingTrip));

  window.location.href = `/login?next=${encodeURIComponent(PLANNER_REDIRECT)}`;
  return;
}

      // Generate itinerary for authenticated users
      const response = await fetch("/api/generate-trip", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          origin,
          destination,
          budget,
          duration,
          travelType,
          travelers,
          tripId: initialTrip?.id || null,
        }),
      });

      const responseText = await response.text();
      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error("Invalid server response.");
      }

      // Handle expired or missing authentication
      if (response.status === 401) {
        sessionStorage.setItem(
          PENDING_TRIP_KEY,
          JSON.stringify({
            origin,
            destination,
            budget,
            duration,
            travelType,
            travelers,
          })
        );

        window.location.href = `/login?next=${encodeURIComponent(
          PLANNER_REDIRECT
        )}`;

        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      if (!data.itinerary) {
        throw new Error("Gemini returned an empty itinerary.");
      }

      setItinerary(data.itinerary);
      if (initialTrip && onTripUpdated) {
  onTripUpdated({
    ...initialTrip,
    origin,
    destination,
    budget: Number(budget),
    duration,
    travel_type: travelType,
    travelers: Number(travelers),
    itinerary: data.itinerary,
    locations: data.locations || [],
    created_at: data.savedAt || initialTrip.created_at,
  });
}
      setMessage("Your travel plan is ready!");

      window.dispatchEvent(
        new CustomEvent("voyage-locations-updated", {
          detail: {
            locations: data.locations || [],
            destination: destination,
          },
        })
      );
    } catch (error) {
      console.error("Trip generation failed:", error);

      setMessage(
        error.message || "Unable to generate your trip. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#D6AD60]/20 bg-[#111722] p-6 md:p-10"
      >
        <div className="mb-7 flex flex-wrap items-center gap-2 border-b border-white/10 pb-5">
          <span className="mr-1 text-xs tracking-wider text-gray-400">
            QUICK PRESETS:
          </span>
          {QUICK_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className="rounded-full border border-[#D6AD60]/35 bg-[#080B10] px-3.5 py-1.5 text-xs text-[#E9C987] transition hover:border-[#D6AD60] hover:bg-[#D6AD60]/15"
            >
              ✦ {preset.label}
            </button>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="mb-3 block text-sm text-gray-300">
              Starting Location
            </label>
            <input
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="e.g. Delhi"
              className="w-full rounded-xl border border-white/10 bg-[#080B10] px-5 py-4 text-white outline-none focus:border-[#D6AD60]"
            />
            <div className="mt-2.5 flex flex-wrap gap-2">
              {["Delhi", "Mumbai", "Bengaluru"].map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => setOrigin(city)}
                  className={`rounded-full border px-3 py-1 text-[11px] transition ${
                    origin === city
                      ? "border-[#D6AD60] bg-[#D6AD60]/15 text-[#E9C987]"
                      : "border-white/15 bg-[#080B10] text-gray-400 hover:border-[#D6AD60]/60 hover:text-[#E9C987]"
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-3 block text-sm text-gray-300">
              Destination
            </label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Where do you want to go?"
              className="w-full rounded-xl border border-white/10 bg-[#080B10] px-5 py-4 text-white outline-none focus:border-[#D6AD60]"
            />
            <div className="mt-2.5 flex flex-wrap gap-2">
              {QUICK_DESTINATIONS.map((place) => (
                <button
                  key={place}
                  type="button"
                  onClick={() => setDestination(place)}
                  className={`rounded-full border px-3 py-1 text-[11px] transition ${
                    destination === place
                      ? "border-[#D6AD60] bg-[#D6AD60]/15 text-[#E9C987]"
                      : "border-white/15 bg-[#080B10] text-gray-400 hover:border-[#D6AD60]/60 hover:text-[#E9C987]"
                  }`}
                >
                  {place}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-3 block text-sm text-gray-300">
              Total Group Budget (INR)
            </label>
            <input
              type="number"
              min="1"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="e.g. 25000"
              className="w-full rounded-xl border border-white/10 bg-[#080B10] px-5 py-4 text-white outline-none focus:border-[#D6AD60]"
            />
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {["25000", "50000", "100000"].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setBudget(amt)}
                  className={`rounded-full border px-3 py-1 text-[11px] transition ${
                    budget === amt
                      ? "border-[#D6AD60] bg-[#D6AD60]/15 text-[#E9C987]"
                      : "border-white/15 bg-[#080B10] text-gray-400 hover:border-[#D6AD60]/60 hover:text-[#E9C987]"
                  }`}
                >
                  ₹{Number(amt).toLocaleString("en-IN")}
                </button>
              ))}
              {perTravellerBudget !== null && (
                <span className="ml-1 text-[11px] text-[#E9C987]">
                  ≈ ₹{perTravellerBudget.toLocaleString("en-IN")} / traveller
                </span>
              )}
              {dailyGroupBudget !== null && (
                <span className="text-[11px] text-gray-400">
                  • ≈ ₹{dailyGroupBudget.toLocaleString("en-IN")} / day
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="mb-3 block text-sm text-gray-300">
              Travel Duration
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#080B10] px-5 py-4 text-gray-300 outline-none focus:border-[#D6AD60]"
            >
              <option value="">Select duration</option>
              <option>2-3 Days</option>
              <option>4-5 Days</option>
              <option>6-7 Days</option>
              <option>8-10 Days</option>
              <option>10+ Days</option>
            </select>
          </div>

          <div>
            <label className="mb-3 block text-sm text-gray-300">
              Travel Type
            </label>
            <select
              value={travelType}
              onChange={(e) => setTravelType(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#080B10] px-5 py-4 text-gray-300 outline-none focus:border-[#D6AD60]"
            >
              <option value="">Choose your travel style</option>
              <option>Solo Adventure</option>
              <option>Couple Getaway</option>
              <option>Family Vacation</option>
              <option>Friends Trip</option>
            </select>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {[
                "Solo Adventure",
                "Couple Getaway",
                "Family Vacation",
                "Friends Trip",
              ].map((styleOption) => (
                <button
                  key={styleOption}
                  type="button"
                  onClick={() => setTravelType(styleOption)}
                  className={`rounded-full border px-3 py-1 text-[11px] transition ${
                    travelType === styleOption
                      ? "border-[#D6AD60] bg-[#D6AD60]/15 text-[#E9C987]"
                      : "border-white/15 bg-[#080B10] text-gray-400 hover:border-[#D6AD60]/60 hover:text-[#E9C987]"
                  }`}
                >
                  {styleOption}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-3 block text-sm text-gray-300">
              Number of Travellers
            </label>
            <input
              type="number"
              min="1"
              max="20"
              value={travelers}
              onChange={(e) => setTravelers(e.target.value)}
              placeholder="e.g. 2"
              className="w-full rounded-xl border border-white/10 bg-[#080B10] px-5 py-4 text-white outline-none focus:border-[#D6AD60]"
            />
            <p className="mt-2 text-xs text-gray-500">
              Enter the total number of people travelling (1–20).
            </p>
          </div>
        </div>

        {hasAnyInput && (
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#080B10] px-4 py-3 text-xs text-gray-300">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[#E9C987]">✦ Trip Preview:</span>
              <span>
                {origin.trim() || "Origin"} →{" "}
                {destination.trim() || "Destination"}
              </span>
              {budget ? (
                <span>• ₹{Number(budget).toLocaleString("en-IN")}</span>
              ) : null}
              {duration ? <span>• {duration}</span> : null}
              {travelType ? <span>• {travelType}</span> : null}
              <span>
                • {travelers || "1"}{" "}
                {Number(travelers) === 1 ? "Traveller" : "Travellers"}
              </span>
            </div>

            <button
              type="button"
              onClick={handleClearForm}
              className="rounded-full border border-white/15 px-3.5 py-1 text-[11px] text-gray-400 transition hover:border-[#D6AD60]/60 hover:text-[#E9C987]"
            >
              Clear Form
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-xl bg-[#D6AD60] py-4 font-semibold text-[#080B10] transition hover:bg-[#E9C987] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? "✦ Creating Your Travel Plan..."
            : "✦ Generate My AI Travel Plan"}
        </button>

        {message && (
          <p
            role="status"
            className="mt-5 text-center text-sm text-[#E9C987]"
          >
            {message}
          </p>
        )}

        <p className="mt-4 text-center text-xs text-gray-500">
          Personalized itineraries • Smart recommendations • Budget-friendly plans
        </p>
      </form>

      {itinerary && (
        <section className="print-itinerary mt-10 rounded-3xl border border-[#D6AD60]/20 bg-[#111722] p-6 md:p-10">
          <h2 className="mb-8 text-3xl font-serif text-[#D6AD60] md:text-4xl">
            Your AI Travel Itinerary
          </h2>

          <div className="no-print mb-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                printItinerary({
                  origin,
                  destination,
                  budget,
                  duration,
                  travelType,
                  travelers,
                })
              }
              className="rounded-xl bg-[#D6AD60] px-6 py-3 font-semibold text-[#080B10] transition hover:bg-[#E9C987]"
            >
              ↓ Download Travel Itinerary
            </button>

            <button
              type="button"
              onClick={handleCopyItinerary}
              className="rounded-xl border border-[#D6AD60]/50 bg-[#080B10] px-6 py-3 font-semibold text-[#E9C987] transition hover:border-[#D6AD60] hover:bg-[#D6AD60]/15"
            >
              {copied ? "✓ Copied to Clipboard!" : "⧉ Copy Itinerary"}
            </button>
          </div>

          <article className="voyage-markdown text-sm leading-8 text-gray-300 md:text-base">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => (
                  <h1 className="mb-5 mt-8 text-3xl font-serif font-bold text-[#E9C987]">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="mb-4 mt-8 border-b border-[#D6AD60]/20 pb-3 text-2xl font-serif font-bold text-[#E9C987]">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="mb-3 mt-6 text-xl font-semibold text-[#D6AD60]">
                    {children}
                  </h3>
                ),
                p: ({ children }) => (
                  <p className="mb-4 leading-8 text-gray-300">{children}</p>
                ),
                strong: ({ children }) => (
                  <strong className="font-semibold text-white">
                    {children}
                  </strong>
                ),
                ul: ({ children }) => (
                  <ul className="mb-5 ml-6 list-disc space-y-2 marker:text-[#D6AD60]">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="mb-5 ml-6 list-decimal space-y-2 marker:text-[#D6AD60]">
                    {children}
                  </ol>
                ),
                li: ({ children }) => (
                  <li className="pl-2 leading-7">{children}</li>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="my-5 border-l-2 border-[#D6AD60] bg-[#080B10] px-5 py-3 italic text-gray-400">
                    {children}
                  </blockquote>
                ),
                table: ({ children }) => (
                  <div className="my-6 overflow-x-auto rounded-xl border border-white/10">
                    <table className="w-full min-w-[500px] border-collapse text-left text-sm">
                      {children}
                    </table>
                  </div>
                ),
                thead: ({ children }) => (
                  <thead className="bg-[#D6AD60]/15 text-[#E9C987]">
                    {children}
                  </thead>
                ),
                th: ({ children }) => (
                  <th className="border-b border-white/10 px-4 py-3 font-semibold">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="border-b border-white/10 px-4 py-3 text-gray-300">
                    {children}
                  </td>
                ),
                hr: () => <hr className="my-8 border-white/10" />,
                a: ({ href, children }) => (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#E9C987] underline underline-offset-4 hover:text-white"
                  >
                    {children}
                  </a>
                ),
              }}
            >
              {itinerary.replace(/\\([#*_`[\]()])/g, "$1")}
            </ReactMarkdown>
          </article>
        </section>
      )}
    </div>
  );
}