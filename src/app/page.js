"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import TripPlannerForm from "./components/TripPlannerForm";
import MapSection from "./components/MapSection";
import Reveal from "./components/Reveal";

const destinations = [
  {
    name: "Kashmir",
    country: "Jammu & Kashmir, India",
    category: "PARADISE VALLEY",
    description: "Dal Lake shikaras, alpine meadows and serene mountain air.",
    image:
      "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?w=1000",
    number: "01",
  },
  {
    name: "Manali",
    country: "Himachal Pradesh, India",
    category: "MOUNTAINS",
    description: "Snow-covered peaks and unforgettable Himalayan escapes.",
    image:
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1000",
    number: "02",
  },
  {
    name: "Jaipur",
    country: "Rajasthan, India",
    category: "CULTURE",
    description: "Royal architecture, colourful streets and heritage.",
    image:
      "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=1000",
    number: "03",
  },
  {
    name: "Kerala",
    country: "India",
    category: "BACKWATERS",
    description: "Palm-lined backwaters, misty tea hills and coastal calm.",
    image:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1000",
    number: "04",
  },
  {
    name: "Goa",
    country: "India",
    category: "BEACHES",
    description: "Golden sunsets, coastal roads and laid-back days.",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1000",
    number: "05",
  },
  {
    name: "Meghalaya",
    country: "India",
    category: "LIVING ROOTS",
    description: "Cloud-wrapped hills, waterfalls and living root bridges.",
    image:
      "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=1000",
    number: "06",
  },
  {
    name: "Bali",
    country: "Indonesia",
    category: "TROPICAL",
    description: "Tropical landscapes and peaceful island experiences.",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1000",
    number: "07",
  },
  {
    name: "Swiss Alps",
    country: "Switzerland",
    category: "ADVENTURE",
    description: "Alpine villages and breathtaking mountain scenery.",
    image:
      "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1000",
    number: "08",
  },
  {
    name: "Santorini",
    country: "Greece",
    category: "ROMANTIC",
    description: "Whitewashed villages and Mediterranean sunsets.",
    image:
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1000",
    number: "09",
  },
];

const travelStyles = [
  {
    title: "Mountain escapes",
    suggestedDestination: "Manali",
    tag: "FEATURED: MANALI",
    description: "Find your way to the hills, valleys and quiet mountain towns.",
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900",
    number: "01",
  },
  {
    title: "Coastal getaways",
    suggestedDestination: "Goa",
    tag: "FEATURED: GOA",
    description: "Discover beaches, island life and beautiful sunsets.",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900",
    number: "02",
  },
  {
    title: "Culture & heritage",
    suggestedDestination: "Jaipur",
    tag: "FEATURED: JAIPUR",
    description: "Explore historic places, local traditions and hidden stories.",
    image:
      "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=900",
    number: "03",
  },
];

const features = [
  {
    number: "01",
    title: "Made around you",
    description:
      "Your interests, travel style and preferences shape every itinerary.",
    icon: "✳",
  },
  {
    number: "02",
    title: "Budget-conscious planning",
    description:
      "Plan your journey around your budget with estimates in Indian Rupees.",
    icon: "₹",
  },
  {
    number: "03",
    title: "Explore visually",
    description:
      "Discover destinations and understand your journey with an interactive map.",
    icon: "⌖",
  },
  {
    number: "04",
    title: "Your trips, together",
    description:
      "Keep your generated travel plans saved in your personal dashboard.",
    icon: "✧",
  },
];

const steps = [
  {
    number: "01",
    title: "Tell us your plans",
    description:
      "Choose your destination, budget, duration and the kind of experience you want.",
  },
  {
    number: "02",
    title: "Let AI plan",
    description:
      "VOYAGE AI creates a personalized itinerary based on your travel preferences.",
  },
  {
    number: "03",
    title: "Explore your journey",
    description:
      "Review your itinerary, explore locations on the map and save your travel plan.",
  },
];

const testimonials = [
  {
    quote:
      "Planned a 5-day Kashmir family trip under ₹45,000 in under a minute. The day-by-day pacing and map pins saved us hours of research.",
    author: "Aarav Mehta",
    route: "Delhi → Kashmir • 5 Days",
  },
  {
    quote:
      "Having an interactive map update right beside the itinerary made visualizing our Bali route effortless. The print PDF looked like a boutique agency brochure.",
    author: "Ananya Verma",
    route: "Bengaluru → Bali • 6 Days",
  },
  {
    quote:
      "Instead of generic tourist checklists, VOYAGE AI balanced Jaipur forts, local food stops, and relaxed evenings that actually matched our budget.",
    author: "Rohan Kapoor",
    route: "Mumbai → Jaipur • 4 Days",
  },
];

export default function Home() {
  const router = useRouter();
  const [selectedDestination, setSelectedDestination] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [alertEmail, setAlertEmail] = useState("");
  const [alertStatus, setAlertStatus] = useState("");

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setUser(data?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    setMobileMenuOpen(false);
    router.refresh();
  };

  const handleAlertSubmit = (e) => {
    e.preventDefault();
    if (!alertEmail.trim() || !alertEmail.includes("@")) {
      setAlertStatus("Please enter a valid email address.");
      return;
    }
    setAlertStatus("You're on the list for VOYAGE AI destination alerts!");
    setAlertEmail("");
  };

  const filterTabs = [
    "All",
    "India",
    "International",
    "Mountains",
    "Beaches & Islands",
  ];

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredDestinations = destinations.filter((place) => {
    const matchesFilter =
      activeFilter === "All" ||
      (activeFilter === "India" && place.country.includes("India")) ||
      (activeFilter === "International" && !place.country.includes("India")) ||
      (activeFilter === "Mountains" &&
        ["PARADISE VALLEY", "MOUNTAINS", "LIVING ROOTS", "ADVENTURE"].includes(
          place.category
        )) ||
      (activeFilter === "Beaches & Islands" &&
        ["BACKWATERS", "BEACHES", "TROPICAL", "ROMANTIC"].includes(
          place.category
        ));

    const matchesSearch =
      !normalizedQuery ||
      place.name.toLowerCase().includes(normalizedQuery) ||
      place.country.toLowerCase().includes(normalizedQuery) ||
      place.category.toLowerCase().includes(normalizedQuery) ||
      place.description.toLowerCase().includes(normalizedQuery);

    return matchesFilter && matchesSearch;
  });

  const handleSelectDestination = (placeName) => {
    setSelectedDestination(placeName);
    const plannerEl = document.getElementById("planner");
    if (plannerEl) {
      plannerEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#080B10] text-white">
      {/* NAVIGATION */}
      <nav className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#080B10]/85 px-5 py-4 backdrop-blur-xl md:px-12">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between">
          <Link href="/" className="font-serif text-2xl tracking-[0.12em]">
            <span className="text-[#D6AD60]">✦</span> VOYAGE
            <span className="text-[#D6AD60]"> AI</span>
          </Link>

          <div className="hidden items-center gap-8 text-sm text-gray-400 lg:flex">
            <Link href="/" className="text-[#E9C987]">
              Home
            </Link>
            <a href="#destinations" className="transition hover:text-[#E9C987]">
              Destinations
            </a>
            <a href="#experiences" className="transition hover:text-[#E9C987]">
              Experiences
            </a>
            <a href="#planner" className="transition hover:text-[#E9C987]">
              AI Planner
            </a>
            <a href="#about" className="transition hover:text-[#E9C987]">
              About
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="rounded-full border border-[#D6AD60]/50 px-4 py-2.5 text-xs text-[#E9C987] transition hover:bg-[#D6AD60] hover:text-[#080B10] sm:px-5 sm:text-sm"
                >
                  My Trips
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full border border-white/20 px-4 py-2.5 text-xs text-gray-300 transition hover:border-red-400/60 hover:text-red-300 sm:px-5 sm:text-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full border border-white/20 px-4 py-2.5 text-xs transition hover:border-[#D6AD60] hover:text-[#E9C987] sm:px-5 sm:text-sm"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="rounded-full bg-[#D6AD60] px-4 py-2.5 text-xs font-semibold text-[#080B10] transition hover:bg-[#E9C987] sm:px-5 sm:text-sm"
                >
                  Get Started ↗
                </Link>
              </>
            )}

            {/* MOBILE MENU BUTTON */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="ml-1 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-sm text-[#E9C987] lg:hidden"
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* MOBILE DROPDOWN MENU */}
        {mobileMenuOpen && (
          <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-4 text-sm text-gray-300 lg:hidden">
            <a
              href="#destinations"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#E9C987]"
            >
              Destinations
            </a>
            <a
              href="#experiences"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#E9C987]"
            >
              Experiences
            </a>
            <a
              href="#planner"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#E9C987]"
            >
              AI Planner
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#E9C987]"
            >
              About
            </a>
          </div>
        )}
      </nav>

      {/* HERO */}
      <section className="relative flex min-h-[760px] items-center overflow-hidden px-6 py-24 md:min-h-[850px] md:px-16">
        <div
          className="absolute inset-0 animate-fade-in bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=2200')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#080B10] via-[#080B10]/75 to-[#080B10]/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080B10] via-transparent to-[#080B10]/30" />

        <div className="relative z-10 mx-auto grid w-full max-w-[1400px] items-center gap-14 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="max-w-3xl">
            <div className="mb-8 flex animate-fade-up items-center gap-3 text-[10px] tracking-[0.35em] text-[#E9C987] sm:text-xs">
              <span className="h-px w-12 bg-[#D6AD60]" />
              A NEW WAY TO EXPERIENCE THE WORLD
            </div>

            <h1 className="animate-fade-up font-serif text-6xl leading-[0.98] tracking-tight sm:text-7xl md:text-8xl lg:text-[105px]">
              Travel
              <br />
              beyond
              <br />
              <span className="text-gradient-gold italic">ordinary.</span>
            </h1>

            <p className="mt-8 max-w-xl animate-fade-up text-sm leading-8 text-gray-300 delay-200 sm:text-base md:text-lg">
              Every journey has a story. Let artificial intelligence help
              you discover destinations, create meaningful itineraries and
              make every moment count.
            </p>

            <div className="mt-9 flex animate-fade-up flex-wrap gap-4 delay-400">
              <a
                href="#planner"
                className="rounded-full bg-[#D6AD60] px-8 py-4 text-sm font-semibold text-[#080B10] transition hover:-translate-y-1 hover:bg-[#E9C987]"
              >
                Plan your journey ↗
              </a>

              <a
                href="#destinations"
                className="rounded-full border border-white/30 px-8 py-4 text-sm transition hover:border-[#D6AD60] hover:bg-white/10"
              >
                Discover destinations
              </a>
            </div>

            <div className="mt-14 flex flex-wrap gap-8 border-t border-white/20 pt-7 sm:gap-14">
              <div>
                <p className="font-serif text-2xl text-[#E9C987]">AI</p>
                <p className="mt-1 text-xs text-gray-400">Personalized planning</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-[#E9C987]">INR</p>
                <p className="mt-1 text-xs text-gray-400">Budget-aware trips</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-[#E9C987]">∞</p>
                <p className="mt-1 text-xs text-gray-400">Places to discover</p>
              </div>
            </div>
          </div>

          {/* FLOATING TRAVEL CARD */}
          <div className="hidden justify-center lg:flex">
            <div className="animate-float w-[310px] rounded-3xl border border-white/20 bg-black/30 p-3 shadow-2xl backdrop-blur-xl">
              <div className="relative h-[360px] overflow-hidden rounded-2xl">
                <img
                  src="https://images.unsplash.com/photo-1519681393784-d120267933ba?w=900"
                  alt="Mountain landscape under a starry sky"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                <div className="absolute bottom-5 left-5">
                  <p className="text-[10px] tracking-[0.3em] text-[#E9C987]">
                    YOUR NEXT ADVENTURE
                  </p>
                  <h2 className="mt-2 font-serif text-3xl">
                    Find your escape.
                  </h2>
                </div>
              </div>

              <div className="flex items-center justify-between px-3 py-4">
                <div>
                  <p className="text-xs text-gray-400">Designed around you</p>
                  <p className="mt-1 text-sm">Your journey, your way</p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D6AD60] text-xl text-black">
                  ↗
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 right-8 hidden items-center gap-3 text-[10px] tracking-[0.25em] text-gray-400 md:flex">
          SCROLL TO EXPLORE
          <span className="h-10 w-px bg-[#D6AD60]" />
        </div>
      </section>

      {/* INTRO STRIP */}
      <section className="border-y border-white/10 bg-[#0C1119] px-6 py-12 md:px-16">
        <Reveal>
          <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
            <div className="flex items-center gap-4">
              <span className="text-3xl text-[#D6AD60]">✳</span>
              <div>
                <h3 className="text-sm font-semibold">Travel your way</h3>
                <p className="mt-1 text-xs text-gray-500">
                  Plans shaped around your preferences
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-3xl text-[#D6AD60]">⌖</span>
              <div>
                <h3 className="text-sm font-semibold">Discover more</h3>
                <p className="mt-1 text-xs text-gray-500">
                  Explore places and map your journey
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-3xl text-[#D6AD60]">✧</span>
              <div>
                <h3 className="text-sm font-semibold">Keep your plans close</h3>
                <p className="mt-1 text-xs text-gray-500">
                  Save and revisit your travel itineraries
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* DESTINATIONS */}
      <section id="destinations" className="px-6 py-24 md:px-16 md:py-32">
        <Reveal>
          <div className="mx-auto max-w-[1400px]">
            <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="text-[10px] tracking-[0.35em] text-[#D6AD60]">
                  THE WORLD IS WAITING
                </p>
                <h2 className="mt-5 max-w-2xl font-serif text-4xl leading-tight sm:text-5xl md:text-6xl">
                  Places that stay
                  <span className="text-gradient-gold italic"> with you.</span>
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-7 text-gray-400">
                From familiar escapes to faraway wonders, find inspiration
                for the journey you have been dreaming about.
              </p>
            </div>

            {/* FILTER TABS + SEARCH */}
            <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-2.5">
                {filterTabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveFilter(tab)}
                    className={`rounded-full px-5 py-2 text-xs font-medium tracking-wider transition ${
                      activeFilter === tab
                        ? "bg-[#D6AD60] font-semibold text-[#080B10]"
                        : "border border-white/15 bg-[#111722] text-gray-300 hover:border-[#D6AD60]/60 hover:text-[#E9C987]"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Kashmir, Kerala, Bali..."
                  className="w-full rounded-full border border-white/15 bg-[#111722] px-4 py-2 text-xs text-white outline-none focus:border-[#D6AD60] sm:w-60"
                />
                {(activeFilter !== "All" || searchQuery.trim()) && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFilter("All");
                      setSearchQuery("");
                    }}
                    className="rounded-full border border-white/15 px-3.5 py-2 text-xs text-gray-300 transition hover:border-[#D6AD60] hover:text-[#E9C987]"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <p className="mb-8 text-xs text-gray-500">
              Showing {filteredDestinations.length} of {destinations.length}{" "}
              destinations
            </p>

            {filteredDestinations.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#111722] p-10 text-center">
                <p className="font-serif text-2xl text-[#E9C987]">
                  No matching destinations found
                </p>
                <p className="mt-2 text-sm text-gray-400">
                  Try another keyword or reset your filters to view all 9 places.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredDestinations.map((place) => (
                  <article
                    key={place.name}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111722] transition duration-500 hover:-translate-y-2 hover:border-[#D6AD60]/50"
                  >
                    <div className="image-zoom relative h-[290px] sm:h-[340px]">
                      <img
                        src={place.image}
                        alt={place.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10" />

                      <span className="absolute left-5 top-5 rounded-full border border-white/20 bg-black/40 px-4 py-2 text-[9px] tracking-[0.2em] text-[#E9C987] backdrop-blur-md">
                        {place.category}
                      </span>

                      <span className="absolute bottom-5 right-5 font-serif text-4xl text-white/50">
                        {place.number}
                      </span>

                      <div className="absolute bottom-5 left-5">
                        <p className="text-[10px] tracking-[0.2em] text-[#E9C987]">
                          {place.country}
                        </p>
                        <h3 className="mt-2 font-serif text-3xl">
                          {place.name}
                        </h3>
                      </div>
                    </div>

                    <div className="p-6">
                      <p className="text-sm leading-7 text-gray-400">
                        {place.description}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleSelectDestination(place.name)}
                        className="mt-5 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#D6AD60] transition hover:text-[#E9C987] group-hover:gap-4"
                      >
                        PLAN THIS JOURNEY <span>↗</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </Reveal>
      </section>

      {/* EXPERIENCE CATEGORIES */}
      <section id="experiences" className="bg-[#0C1119] px-6 py-24 md:px-16 md:py-28">
        <Reveal>
          <div className="mx-auto max-w-[1400px]">
            <div className="mb-12 text-center">
              <p className="text-[10px] tracking-[0.35em] text-[#D6AD60]">
                FIND YOUR KIND OF JOURNEY
              </p>
              <h2 className="mt-5 font-serif text-4xl sm:text-5xl md:text-6xl">
                What are you in the mood for?
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-400">
                Every traveller is different. Discover experiences that
                match the way you love to explore.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {travelStyles.map((style) => (
                <button
                  type="button"
                  onClick={() =>
                    handleSelectDestination(style.suggestedDestination)
                  }
                  key={style.number}
                  className="group relative min-h-[390px] overflow-hidden rounded-2xl text-left"
                >
                  <img
                    src={style.image}
                    alt={style.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />

                  <span className="absolute left-6 top-6 rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 text-[9px] tracking-[0.2em] text-[#E9C987] backdrop-blur-md">
                    {style.tag}
                  </span>

                  <div className="absolute inset-x-0 bottom-0 p-7">
                    <p className="text-xs tracking-[0.3em] text-[#E9C987]">
                      EXPERIENCE {style.number}
                    </p>
                    <h3 className="mt-3 font-serif text-3xl sm:text-4xl">
                      {style.title}
                    </h3>
                    <p className="mt-3 max-w-xs text-sm leading-7 text-gray-300">
                      {style.description}
                    </p>
                    <span className="mt-6 inline-block text-sm text-[#E9C987]">
                      Plan {style.suggestedDestination} trip ↗
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* AI PLANNER */}
      <section id="planner" className="scroll-mt-24 px-6 py-24 md:px-16 md:py-32">
        <Reveal>
          <div className="mx-auto max-w-6xl">
            <div className="mb-14 text-center">
              <p className="text-[10px] tracking-[0.35em] text-[#D6AD60]">
                YOUR PERSONAL TRAVEL CONCIERGE
              </p>
              <h2 className="mt-5 font-serif text-4xl sm:text-5xl md:text-6xl">
                Your journey starts
                <span className="text-gradient-gold italic"> here.</span>
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-400">
                Share a few details about your dream trip. Let VOYAGE AI
                turn your ideas into a personalized travel itinerary.
              </p>
            </div>

            <TripPlannerForm prefillDestination={selectedDestination} />
          </div>
        </Reveal>
      </section>

      {/* INTERACTIVE MAP */}
      <section className="border-y border-white/10 bg-[#0C1119] px-6 py-20 md:px-16 md:py-28">
        <Reveal>
          <div className="mx-auto max-w-[1400px]">
            <div className="mb-12 grid gap-6 md:grid-cols-2 md:items-end">
              <div>
                <p className="text-[10px] tracking-[0.35em] text-[#D6AD60]">
                  SEE THE WORLD DIFFERENTLY
                </p>
                <h2 className="mt-5 font-serif text-4xl sm:text-5xl">
                  Your journey, on the map.
                </h2>
              </div>
              <p className="max-w-lg text-sm leading-7 text-gray-400 md:justify-self-end">
                Explore the places included in your generated itinerary
                and get a visual understanding of your travel route.
              </p>
            </div>

            <MapSection />
          </div>
        </Reveal>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-6 py-24 md:px-16 md:py-32">
        <Reveal>
          <div className="mx-auto max-w-[1400px]">
            <div className="mb-16 text-center">
              <p className="text-[10px] tracking-[0.35em] text-[#D6AD60]">
                SIMPLE. PERSONAL. INTELLIGENT.
              </p>
              <h2 className="mt-5 font-serif text-4xl sm:text-5xl md:text-6xl">
                Three steps to your next adventure.
              </h2>
            </div>

            <div className="grid gap-10 md:grid-cols-3">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="reveal-on-scroll border-t border-[#D6AD60]/40 pt-7"
                >
                  <p className="font-serif text-5xl text-[#D6AD60]/50">
                    {step.number}
                  </p>
                  <h3 className="mt-7 font-serif text-3xl">
                    {step.title}
                  </h3>
                  <p className="mt-4 max-w-sm text-sm leading-8 text-gray-400">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* WHY VOYAGE */}
      <section id="about" className="bg-[#0C1119] px-6 py-24 md:px-16 md:py-32">
        <Reveal>
          <div className="mx-auto grid max-w-[1400px] gap-16 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-[10px] tracking-[0.35em] text-[#D6AD60]">
                MORE THAN JUST A TRIP
              </p>
              <h2 className="mt-5 font-serif text-5xl leading-tight sm:text-6xl">
                Travel planning,
                <br />
                <span className="text-gradient-gold italic">
                  reimagined.
                </span>
              </h2>
              <p className="mt-7 max-w-lg text-sm leading-8 text-gray-400">
                We believe planning a trip should be as exciting as taking
                one. VOYAGE AI brings intelligent itinerary generation,
                destination discovery and visual exploration together
                in one travel planning experience.
              </p>

              <a
                href="#planner"
                className="mt-9 inline-flex items-center gap-3 rounded-full border border-[#D6AD60]/60 px-7 py-4 text-sm text-[#E9C987] transition hover:bg-[#D6AD60] hover:text-[#080B10]"
              >
                Create your journey ↗
              </a>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {features.map((feature) => (
                <div
                  key={feature.number}
                  className="reveal-on-scroll rounded-2xl border border-white/10 bg-[#111722] p-7 transition duration-300 hover:border-[#D6AD60]/50"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-3xl text-[#D6AD60]">
                      {feature.icon}
                    </span>
                    <span className="text-xs tracking-widest text-gray-600">
                      {feature.number}
                    </span>
                  </div>
                  <h3 className="mt-8 font-serif text-2xl">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-gray-400">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* TRAVELER STORIES */}
      <section className="px-6 py-24 md:px-16 md:py-28">
        <Reveal>
          <div className="mx-auto max-w-[1400px]">
            <div className="mb-14 text-center">
              <p className="text-[10px] tracking-[0.35em] text-[#D6AD60]">
                TRAVELER EXPERIENCES
              </p>
              <h2 className="mt-5 font-serif text-4xl sm:text-5xl">
                Stories crafted with VOYAGE AI.
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {testimonials.map((item) => (
                <div
                  key={item.author}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111722] p-8 transition hover:border-[#D6AD60]/40"
                >
                  <div>
                    <p className="font-serif text-2xl text-[#D6AD60]">“</p>
                    <p className="mt-3 text-sm leading-8 text-gray-300">
                      {item.quote}
                    </p>
                  </div>

                  <div className="mt-8 border-t border-white/10 pt-5">
                    <p className="font-serif text-lg text-white">
                      {item.author}
                    </p>
                    <p className="mt-1 text-xs tracking-wider text-[#E9C987]">
                      {item.route}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden px-6 py-28 text-center md:px-16 md:py-36">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1800')",
          }}
        />
        <div className="absolute inset-0 bg-[#080B10]/70" />
        <Reveal>
          <div className="relative z-10 mx-auto max-w-3xl">
            <p className="text-[10px] tracking-[0.35em] text-[#E9C987]">
              THE WORLD IS YOURS TO DISCOVER
            </p>
            <h2 className="mt-6 font-serif text-5xl leading-tight sm:text-6xl md:text-7xl">
              Your next story
              <br />
              <span className="text-gradient-gold italic">
                begins today.
              </span>
            </h2>
            <p className="mx-auto mt-6 max-w-lg text-sm leading-8 text-gray-300">
              Stop dreaming about the places you want to visit.
              Start planning the journey that takes you there.
            </p>
            <a
              href="#planner"
              className="mt-9 inline-block rounded-full bg-[#D6AD60] px-9 py-4 text-sm font-semibold text-[#080B10] transition hover:-translate-y-1 hover:bg-[#E9C987]"
            >
              Start planning with AI ↗
            </a>
          </div>
        </Reveal>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#06080C] px-6 py-14 md:px-16">
        <div className="mx-auto grid max-w-[1400px] gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="font-serif text-2xl tracking-widest">
              <span className="text-[#D6AD60]">✦</span> VOYAGE
              <span className="text-[#D6AD60]"> AI</span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-7 text-gray-500">
              Discover more. Travel further. Make every journey yours.
            </p>
          </div>

          <div>
            <h3 className="text-xs tracking-[0.2em] text-[#E9C987]">
              EXPLORE
            </h3>
            <div className="mt-6 flex flex-col gap-4 text-sm text-gray-400">
              <a href="#destinations" className="hover:text-white">Destinations</a>
              <a href="#experiences" className="hover:text-white">Experiences</a>
              <a href="#planner" className="hover:text-white">AI Planner</a>
              <a href="#about" className="hover:text-white">About VOYAGE</a>
            </div>
          </div>

          <div>
            <h3 className="text-xs tracking-[0.2em] text-[#E9C987]">
              YOUR ACCOUNT
            </h3>
            <div className="mt-6 flex flex-col gap-4 text-sm text-gray-400">
              <Link href="/login" className="hover:text-white">Login</Link>
              <Link href="/signup" className="hover:text-white">Create account</Link>
              <Link href="/dashboard" className="hover:text-white">My trips</Link>
            </div>
          </div>

          <div>
            <h3 className="text-xs tracking-[0.2em] text-[#E9C987]">
              TRIP ALERTS
            </h3>
            <p className="mt-5 text-sm leading-7 text-gray-500">
              Get seasonal destination ideas and planning tips in your inbox.
            </p>
            <form onSubmit={handleAlertSubmit} className="mt-4 flex gap-2">
              <input
                type="email"
                value={alertEmail}
                onChange={(e) => setAlertEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-full border border-white/15 bg-[#080B10] px-4 py-2 text-xs text-white outline-none focus:border-[#D6AD60]"
              />
              <button
                type="submit"
                className="rounded-full bg-[#D6AD60] px-4 py-2 text-xs font-semibold text-[#080B10] transition hover:bg-[#E9C987]"
              >
                Join
              </button>
            </form>
            {alertStatus && (
              <p className="mt-2.5 text-xs text-[#E9C987]">{alertStatus}</p>
            )}
          </div>
        </div>

        <div className="mx-auto mt-14 flex max-w-[1400px] flex-col gap-4 border-t border-white/10 pt-7 text-xs text-gray-600 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 VOYAGE AI. All rights reserved.</p>
          <p>Designed for journeys beyond ordinary.</p>
        </div>
      </footer>
    </main>
  );
}