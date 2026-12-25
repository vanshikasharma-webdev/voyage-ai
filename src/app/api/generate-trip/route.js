
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing. Check your .env.local file.");
}

const ai = new GoogleGenAI({ apiKey });

export async function POST(request) {
  try {
    // Verify logged-in user
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please login to generate your travel itinerary." },
        { status: 401 }
      );
    }

    const { origin, destination, budget, duration, travelType, travelers, tripId } = await request.json();
    if (
      !origin?.trim() ||
      !destination?.trim() ||
      !budget ||
      !duration ||
      !travelType ||
      !travelers
    ) {
      return NextResponse.json(
        { error: "Please provide all trip details." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(Number(budget)) || Number(budget) <= 0) {
      return NextResponse.json(
        { error: "Please enter a valid budget." },
        { status: 400 }
      );
    }

    const travelerCount = Number(travelers);

    if (
      !Number.isInteger(travelerCount) ||
      travelerCount < 1 ||
      travelerCount > 20
    ) {
      return NextResponse.json(
        { error: "Please enter between 1 and 20 travellers." },
        { status: 400 }
      );
    }

    const prompt = `
You are VOYAGE AI, a professional travel planner.

Create a practical, detailed and personalized travel itinerary.

TRIP DETAILS:
Starting Location: ${origin}
Destination: ${destination}
Total Group Budget: ₹${budget}
Duration: ${duration}
Travel Type: ${travelType}
Number of Travellers: ${travelerCount}

BUDGET RULES:
- Budget is for the entire group, not per person.
- Calculate approximate per-person cost.
- Include round-trip travel expenses.
- Include accommodation, food, local transport and sightseeing.
- Keep estimated costs within the group budget where practical.
- Clearly label all prices as estimates.
- Never claim prices or schedules are guaranteed.

ITINERARY SECTIONS:
1. Trip Overview
2. How to Reach
3. Day-by-Day Itinerary
4. Places to Visit
5. Food Recommendations
6. Estimated Budget Breakdown
7. Useful Travel Tips

LOCATION RULES:
- Recommend 5 to 8 real tourist attractions in the destination.
- Every location must be relevant to the destination.
- Use the actual commonly known place name.
- Do not invent attractions.
- Include a short description for each place.

OUTPUT FORMAT:
Return ONLY valid JSON.
Do not use Markdown code fences around the JSON.

Use exactly this structure:

{
  "itinerary": "Complete travel itinerary in Markdown format",
  "locations": [
    {
      "name": "Tourist place name",
      "description": "Short description of the place"
    }
  ]
}

The itinerary field must contain all seven itinerary sections.
The locations array must contain 5 to 8 tourist attractions.
Make the itinerary realistic and suitable for the group.
`;

    let response;

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        response = await ai.models.generateContent({
          model: "gemini-3.5-flash-lite",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
          },
        });

        break;
      } catch (error) {
        if (![503, 429].includes(error.status) || attempt === 3) {
          throw error;
        }

        console.log(`Gemini retry attempt: ${attempt}`);

        await new Promise((resolve) =>
          setTimeout(resolve, attempt * 2000)
        );
      }
    }

    const result = JSON.parse(response.text);

    if (
      typeof result.itinerary !== "string" ||
      !Array.isArray(result.locations)
    ) {
      throw new Error("Invalid itinerary response from Gemini.");
    }

  

const tripData = {
  origin: origin.trim(),
  destination: destination.trim(),
  budget: Number(budget),
  duration,
  travel_type: travelType,
  travelers: travelerCount,
  itinerary: result.itinerary,
  locations: result.locations,
};

let savedTrip;
let saveError;

if (tripId) {
  // Update only the logged-in user's existing trip
  const result = await supabase
    .from("trips")
    .update(tripData)
    .eq("id", tripId)
    .eq("user_id", user.id)
    .select("id, created_at")
    .single();

  savedTrip = result.data;
  saveError = result.error;
} else {
  // Create a new trip
  const result = await supabase
    .from("trips")
    .insert({
      ...tripData,
      user_id: user.id,
    })
    .select("id, created_at")
    .single();

  savedTrip = result.data;
  saveError = result.error;
}
    if (saveError) {
      console.error("Supabase save error:", saveError);

      return NextResponse.json(
        { error: "Unable to save your trip. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      itinerary: result.itinerary,
      locations: result.locations,
      tripId: savedTrip.id,
      savedAt: savedTrip.created_at,
    });

  } catch (error) {
    console.error("Trip generation error:", error);

    return NextResponse.json(
      { error: "Unable to generate your trip. Please try again." },
      { status: 500 }
    );
  }
}
