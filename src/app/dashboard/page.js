import DashboardTrips from "./DashboardTrips";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

const quickActions = [
  {
    number: "01",
    title: "AI Trip Planner",
    description: "Create a personalized itinerary using AI, your budget, and travel preferences.",
    href: "/#planner",
    cta: "Open AI Planner ↗",
  },
  {
    number: "02",
    title: "Explore Destinations",
    description: "Discover handpicked Indian and international destinations.",
    href: "/#destinations",
    cta: "Browse Places ↗",
  },
  {
    number: "03",
    title: "Travel Experiences",
    description: "Find mountain escapes, coastal getaways, and cultural experiences.",
    href: "/#experiences",
    cta: "View Experiences ↗",
  },
];

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: trips, error: tripsError } = await supabase
    .from("trips")
    .select(
      "id, created_at, origin, destination, budget, duration, travel_type, travelers, itinerary, locations"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const savedTrips = trips || [];
  const displayName = user.user_metadata?.full_name || "Traveler";

  const uniqueDestinations = new Set(
    savedTrips
      .map((trip) => trip.destination?.trim().toLowerCase())
      .filter(Boolean)
  ).size;

  const recentTrip = savedTrips[0];

  return (
    <main className="min-h-screen bg-[#080B10] px-5 py-10 text-white md:px-12 md:py-12">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <Link href="/" className="font-serif text-2xl tracking-[0.12em] text-white">
            <span className="text-[#D6AD60]">✦</span> VOYAGE
            <span className="text-[#D6AD60]"> AI</span>
          </Link>

          <nav className="flex flex-wrap items-center gap-6 text-sm text-gray-400">
            <Link href="/" className="transition hover:text-[#E9C987]">Home</Link>
            <Link href="/#destinations" className="transition hover:text-[#E9C987]">Destinations</Link>
            <Link href="/#planner" className="transition hover:text-[#E9C987]">AI Planner</Link>
            <span className="text-[#E9C987]">Dashboard</span>
          </nav>
        </header>

        {/* Welcome */}
        <section className="mt-12 rounded-3xl border border-[#D6AD60]/20 bg-[#111722] p-7 md:p-11">
          <p className="text-xs uppercase tracking-[0.3em] text-[#D6AD60]">
            YOUR PERSONAL TRAVEL SPACE
          </p>

          <h1 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">
            Welcome back,{" "}
            <span className="text-gradient-gold italic">{displayName}</span>!
          </h1>

          <p className="mt-3 text-sm text-gray-400">{user.email}</p>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-gray-300 md:text-base">
            Your next adventure starts here. Manage your saved journeys,
            explore new destinations, and create your next AI-powered itinerary.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/#planner"
              className="rounded-full bg-[#D6AD60] px-7 py-3.5 text-sm font-semibold text-[#080B10] transition hover:bg-[#E9C987]"
            >
              Plan a New Trip ↗
            </Link>

            <Link
              href="/"
              className="rounded-full border border-white/20 px-7 py-3.5 text-sm text-gray-200 transition hover:border-[#D6AD60] hover:text-[#E9C987]"
            >
              Back to Home
            </Link>
          </div>
        </section>

        {/* Statistics */}
        <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#111722] p-6">
            <p className="text-sm text-gray-400">Total Trips</p>
            <h2 className="mt-3 font-serif text-4xl text-[#D6AD60]">
              {savedTrips.length}
            </h2>
            <p className="mt-2 text-xs text-gray-500">Your saved journeys</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111722] p-6">
            <p className="text-sm text-gray-400">Destinations Explored</p>
            <h2 className="mt-3 font-serif text-4xl text-[#D6AD60]">
              {uniqueDestinations}
            </h2>
            <p className="mt-2 text-xs text-gray-500">Unique destinations in your trips</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111722] p-6">
            <p className="text-sm text-gray-400">Latest Adventure</p>
            <h2 className="mt-3 truncate font-serif text-2xl text-[#D6AD60]">
              {recentTrip?.destination || "Not planned yet"}
            </h2>
            <p className="mt-2 text-xs text-gray-500">
              {recentTrip
                ? new Date(recentTrip.created_at).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : "Create your first trip"}
            </p>
          </div>
        </section>

        {/* Saved Trips */}
        {/* Saved Trips */}
{tripsError && (
  <div className="mt-10 rounded-xl border border-red-500/20 bg-red-500/5 p-5 text-sm text-red-300">
    Unable to load your saved trips. Please refresh the page.
  </div>
)}

<DashboardTrips trips={savedTrips} />

        {/* Quick Actions */}
        <section className="mt-14">
          <p className="text-xs tracking-[0.3em] text-[#D6AD60]">
            KEEP EXPLORING
          </p>
          <h2 className="mt-3 font-serif text-3xl">Discover More</h2>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {quickActions.map((card) => (
              <div
                key={card.number}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111722] p-7 transition hover:border-[#D6AD60]/50"
              >
                <div>
                  <span className="font-serif text-3xl text-[#D6AD60]/60">
                    {card.number}
                  </span>
                  <h3 className="mt-5 font-serif text-2xl">{card.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-gray-400">
                    {card.description}
                  </p>
                </div>

                <Link
                  href={card.href}
                  className="mt-6 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#E9C987] transition hover:text-white"
                >
                  {card.cta}
                </Link>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-16 border-t border-white/10 pt-6 text-center text-xs text-gray-500">
          VOYAGE AI · Your personal travel companion
        </footer>
      </div>
    </main>
  );
}
