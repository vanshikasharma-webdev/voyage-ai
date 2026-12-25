
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { locations, destination } = await request.json();

    if (!Array.isArray(locations) || !destination) {
      return NextResponse.json(
        { error: "Locations and destination are required." },
        { status: 400 }
      );
    }

    const geocodedLocations = [];

    for (const place of locations.slice(0, 8)) {
      try {
        const query = `${place.name}, ${destination}`;

        const url = new URL(
          "https://nominatim.openstreetmap.org/search"
        );

        url.searchParams.set("format", "jsonv2");
        url.searchParams.set("limit", "1");
        url.searchParams.set("q", query);

        const response = await fetch(url, {
          headers: {
            "User-Agent": "VoyageAI-TravelPlanner/1.0",
          },
          next: {
            revalidate: 86400,
          },
        });

        if (!response.ok) {
          console.error("Geocoding failed:", response.status);
          continue;
        }

        const results = await response.json();

        if (results.length > 0) {
          geocodedLocations.push({
            name: place.name,
            description: place.description,
            lat: Number(results[0].lat),
            lon: Number(results[0].lon),
          });
        }
      } catch (error) {
        console.error(`Unable to locate ${place.name}:`, error);
      }

      // Respect Nominatim's public service rate limit.
      await new Promise((resolve) => setTimeout(resolve, 1100));
    }

    return NextResponse.json({
      success: true,
      locations: geocodedLocations,
    });

  } catch (error) {
    console.error("Geocoding API error:", error);

    return NextResponse.json(
      { error: "Unable to locate travel destinations." },
      { status: 500 }
    );
  }
}
