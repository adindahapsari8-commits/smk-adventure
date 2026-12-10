import { getDB, getGameConfig, getSchoolProfile } from "@/lib/db/cloudflare";

export async function GET() {
  const db = getDB();
  const [profile, config] = await Promise.all([getSchoolProfile(db), getGameConfig(db)]);
  return Response.json(
    { profile, event: { title: config.eventTitle, date: config.eventDate } },
    {
      headers: {
        "Cache-Control": "public, max-age=60, s-maxage=300",
      },
    }
  );
}
