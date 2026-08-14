// Google Calendar event + Meet link creation using a service account.
//
// Note: automatic Meet link creation requires Google Workspace. On Workspace,
// set GOOGLE_IMPERSONATE_EMAIL (with domain-wide delegation) so events are
// created as that user and attendees can be invited. Without Workspace, set
// GOOGLE_MEET_FALLBACK_URL to a reusable Meet room instead.

import { getServiceAccount, getGoogleAccessToken } from "./google-auth";

/**
 * Create a calendar event with a Meet link for the consultation.
 * Returns the Meet URL, the fallback URL, or null when nothing is configured.
 */
export async function createMeetLink(opts: {
  startUtc: Date;
  durationMin: number;
  customerName: string;
  customerEmail: string;
  topic?: string;
}): Promise<string | null> {
  const fallback = process.env.GOOGLE_MEET_FALLBACK_URL || null;
  const sa = getServiceAccount();
  if (!sa) return fallback;

  try {
    const token = await getGoogleAccessToken(
      sa,
      "https://www.googleapis.com/auth/calendar",
      process.env.GOOGLE_IMPERSONATE_EMAIL || undefined
    );
    const calendarId = process.env.GOOGLE_CALENDAR_ID || "primary";
    const end = new Date(opts.startUtc.getTime() + opts.durationMin * 60_000);
    const canInvite = Boolean(process.env.GOOGLE_IMPERSONATE_EMAIL);

    const res = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?conferenceDataVersion=1`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          summary: `ANS consultation — ${opts.customerName}`,
          description: opts.topic || "Free visa consultation",
          start: { dateTime: opts.startUtc.toISOString() },
          end: { dateTime: end.toISOString() },
          conferenceData: {
            createRequest: {
              requestId: `ans-${opts.startUtc.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
              conferenceSolutionKey: { type: "hangoutsMeet" },
            },
          },
          ...(canInvite ? { attendees: [{ email: opts.customerEmail }] } : {}),
        }),
      }
    );
    if (!res.ok) throw new Error(`Calendar API ${res.status}: ${await res.text()}`);
    const event = await res.json();
    return event.hangoutLink || event.conferenceData?.entryPoints?.[0]?.uri || fallback;
  } catch (err) {
    console.error("Meet link creation failed:", err);
    return fallback;
  }
}
