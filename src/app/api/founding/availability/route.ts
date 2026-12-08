import { NextResponse } from "next/server";

import { getFoundingAvailability } from "@/lib/founding/seats";

/**
 * Verified remaining Founding 500 seats.
 *
 * `verified: false` means availability could not be established. The client
 * must then render no availability claim at all — not a guess, not a stale
 * number, not a countdown. Owner direction: never fabricate scarcity.
 */
export async function GET() {
  const availability = await getFoundingAvailability();

  return NextResponse.json(availability, {
    headers: {
      // Short cache: the number may be shown publicly, but it must not go stale
      // enough to claim seats that are gone.
      "Cache-Control": "public, max-age=15, stale-while-revalidate=30",
    },
  });
}
