import { NextRequest, NextResponse } from "next/server";

/** Proxy OpenStreetMap Nominatim for ride-hail style address search (Kathmandu bias). */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q || q.length < 3) {
    return NextResponse.json({ results: [] });
  }

  const params = new URLSearchParams({
    q,
    format: "jsonv2",
    addressdetails: "1",
    limit: "6",
    countrycodes: "np",
    viewbox: "85.20,27.60,85.45,27.80", // Kathmandu valley bias
    bounded: "0",
  });

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?${params}`,
      {
        headers: {
          "User-Agent": "MilanNursery/1.0 (local ecommerce; contact@milannursery.local)",
          Accept: "application/json",
        },
        next: { revalidate: 0 },
      }
    );
    if (!res.ok) {
      return NextResponse.json({ results: [], error: "geocode_failed" }, { status: 502 });
    }
    const data = (await res.json()) as Array<{
      display_name: string;
      lat: string;
      lon: string;
      type?: string;
      address?: Record<string, string>;
    }>;

    const results = data.map((r) => ({
      label: r.display_name,
      lat: Number(r.lat),
      lon: Number(r.lon),
      type: r.type,
      shortLabel: [
        r.address?.road,
        r.address?.suburb || r.address?.neighbourhood,
        r.address?.city || r.address?.town || r.address?.village,
        r.address?.state,
      ]
        .filter(Boolean)
        .join(", "),
    }));

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [], error: "geocode_error" }, { status: 500 });
  }
}
