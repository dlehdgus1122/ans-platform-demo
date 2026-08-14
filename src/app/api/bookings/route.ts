import { NextRequest, NextResponse } from "next/server";
import { getSupabase, devStore, type Booking } from "@/lib/db";
import { generateSlotDays } from "@/lib/slots";
import { createMeetLink } from "@/lib/google-meet";
import { sendBookingConfirmation, notifyStaff } from "@/lib/email";

// GET → available days/slots + which slots are already booked (no personal data exposed)
export async function GET() {
  const days = generateSlotDays();
  const allSlots = days.flatMap((d) => d.slots);

  let booked: string[] = [];
  const supabase = getSupabase();
  if (supabase) {
    const { data, error } = await supabase
      .from("bookings")
      .select("slot_start")
      .in("slot_start", allSlots);
    if (error) {
      return NextResponse.json({ error: "Failed to load bookings" }, { status: 500 });
    }
    booked = (data ?? []).map((r) => new Date(r.slot_start).toISOString());
  } else {
    booked = allSlots.filter((s) => devStore.bookings.has(s));
  }

  return NextResponse.json({ days, booked });
}

// POST → confirm a booking (slot uniqueness enforced by DB constraint / dev map)
export async function POST(req: NextRequest) {
  let body: {
    slotStart?: string;
    name?: string;
    email?: string;
    phone?: string;
    topic?: string;
    visaResult?: unknown;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { slotStart, name, email, phone, topic, visaResult } = body;
  if (!slotStart || !name?.trim() || !email?.trim()) {
    return NextResponse.json({ error: "Name, email and a time slot are required" }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
  }

  // slot must be one we actually offer and still in the future
  const valid = generateSlotDays().some((d) => d.slots.includes(slotStart));
  if (!valid) {
    return NextResponse.json({ error: "This time slot is not available" }, { status: 400 });
  }

  const booking: Booking = {
    slot_start: slotStart,
    name: name.trim(),
    email: email.trim(),
    phone: phone?.trim() || undefined,
    topic: topic?.trim() || undefined,
    visa_result: visaResult ?? null,
    meet_link: null,
    created_at: new Date().toISOString(),
  };

  const supabase = getSupabase();
  if (supabase) {
    const { error } = await supabase.from("bookings").insert(booking);
    if (error) {
      // 23505 = unique_violation → slot already taken
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "Sorry, that slot was just booked. Please pick another time." },
          { status: 409 }
        );
      }
      console.error("Booking insert failed:", error);
      return NextResponse.json({ error: "Failed to save booking" }, { status: 500 });
    }
  } else {
    if (devStore.bookings.has(slotStart)) {
      return NextResponse.json(
        { error: "Sorry, that slot was just booked. Please pick another time." },
        { status: 409 }
      );
    }
    devStore.bookings.set(slotStart, booking);
  }

  // Post-booking side effects; the booking stays confirmed even if these fail.
  const startUtc = new Date(slotStart);
  const meetLink = await createMeetLink({
    startUtc,
    durationMin: 30,
    customerName: booking.name,
    customerEmail: booking.email,
    topic: booking.topic,
  });
  if (meetLink) {
    booking.meet_link = meetLink;
    if (supabase) {
      await supabase.from("bookings").update({ meet_link: meetLink }).eq("slot_start", slotStart);
    }
  }
  const emailSent = await sendBookingConfirmation({
    to: booking.email,
    name: booking.name,
    startUtc,
    meetLink,
  }).catch((err) => {
    console.error("Confirmation email failed:", err);
    return false;
  });
  notifyStaff(
    `New booking: ${booking.name} — ${slotStart}`,
    `<p><strong>${booking.name}</strong> (${booking.email}${booking.phone ? `, ${booking.phone}` : ""})</p>
     <p>Slot: ${slotStart}</p>
     <p>Topic: ${booking.topic || "—"}</p>
     <p>Meet: ${meetLink || "not generated"}</p>`
  ).catch((err) => console.error("Staff notification failed:", err));

  return NextResponse.json({ ok: true, slotStart, meetLink, emailSent });
}
