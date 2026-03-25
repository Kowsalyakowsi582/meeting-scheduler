"use client";

import { FormEvent, useState } from "react";

const MEETING_MONTH = new Date(2026, 2, 1); // March 2026 (0-indexed)
const TIME_SLOTS = ["16:30", "16:45", "17:00", "17:15", "17:30"] as const;
const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;

type SelectedDay = Date | undefined;
type TimeSlot = (typeof TIME_SLOTS)[number] | undefined;
type Step = "time" | "info" | "confirmed";

function isWeekend(date: Date) {
  const day = date.getDay();
  return day === 0 || day === 6;
}

export default function MeetingSchedulerPage() {
  const [step, setStep] = useState<Step>("time");
  const [selectedDate, setSelectedDate] = useState<SelectedDay>();
  const [selectedTime, setSelectedTime] = useState<TimeSlot>();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [emailSendStatus, setEmailSendStatus] = useState<
    | { state: "idle" }
    | { state: "sending" }
    | { state: "sent"; to: string }
    | { state: "error"; message: string }
  >({ state: "idle" });

  const today = new Date();

  const disabledDays = [
    { before: today }, // disable past dates
    (date: Date) => isWeekend(date), // disable weekends
    { before: MEETING_MONTH, after: new Date(2026, 2, 31) }, // limit to March 2026
  ];

  const formattedSelectedDate =
    selectedDate &&
    selectedDate.toLocaleDateString(undefined, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const canContinueFromTimeStep = Boolean(selectedDate && selectedTime);
  const bookingDisplayDate =
    selectedDate &&
    selectedDate.toLocaleDateString(undefined, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  async function handleInfoSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedDate || !selectedTime) return;
    if (!firstName || !lastName || !email) return;

    const dateDisplay = selectedDate.toLocaleDateString(undefined, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    try {
      setEmailSendStatus({ state: "sending" });
      const res = await fetch("/api/send-booking-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dateDisplay,
          time: selectedTime,
          firstName,
          lastName,
          email,
        }),
      });
      const data = (await res.json()) as
        | { ok: true; to?: string }
        | { ok?: false; error?: string; details?: string };

      if (!res.ok || !("ok" in data) || data.ok !== true) {
        setEmailSendStatus({
          state: "error",
          message:
            (data && "error" in data && data.error) ||
            "Email API returned an error",
        });
      } else {
        setEmailSendStatus({
          state: "sent",
          to: (data && "to" in data && data.to) || "your inbox",
        });
      }
    } catch (error) {
      console.error("Failed to send booking email", error);
      setEmailSendStatus({
        state: "error",
        message: "Network error while sending email",
      });
    }

    setStep("confirmed");
  }

  return (
    <main className="min-h-screen bg-slate-100 flex flex-col items-center justify-start py-10 px-4">
      {/* Top progress / stepper */}
      <div className="w-full max-w-5xl mb-8 flex flex-col items-center gap-3">
        <div className="flex items-center gap-10 text-xs font-semibold tracking-[0.26em] uppercase text-slate-500">
          <div className="flex items-center gap-2">
            <div
              className={[
                "w-5 h-5 rounded-full flex items-center justify-center text-[0.6rem]",
                step === "time"
                  ? "bg-sky-500 text-white"
                  : "bg-sky-500 text-white",
              ].join(" ")}
            >
              {step === "time" ? "1" : "✓"}
            </div>
            <span
              className={
                step === "time" || step === "info" || step === "confirmed"
                  ? "text-slate-900"
                  : "text-slate-400"
              }
            >
              Choose time
            </span>
          </div>
          <div className="h-px w-16 bg-slate-300" />
          <div className="flex items-center gap-2 text-slate-400">
            <div
              className={[
                "w-5 h-5 rounded-full flex items-center justify-center text-[0.6rem]",
                step === "info" || step === "confirmed"
                  ? "bg-sky-500 text-white"
                  : "border border-slate-300 text-slate-400",
              ].join(" ")}
            >
              {step === "confirmed" ? "✓" : "2"}
            </div>
            <span
              className={
                step === "info" || step === "confirmed"
                  ? "text-slate-900"
                  : "text-slate-400"
              }
            >
              Your info
            </span>
          </div>
        </div>

        {/* Logo / brand */}
        <div className="flex items-center justify-center">
  <img
    src="https://cdn.prod.website-files.com/6059f5c21023d67f1f75b7bc/60770ba173bfd052b37f0dd9_Climatiq_logo_400p-W.png"
    alt="Climatiq Logo"
    className="h-14 object-contain"
  />
</div>
      </div>

      {/* Step 1: Choose time */}
      {step === "time" && (
        <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl shadow-slate-300/60 flex flex-col md:flex-row overflow-hidden">
          {/* Left: calendar panel */}
          <section className="w-full md:w-5/12 bg-gradient-to-b from-[#2d3b52] to-[#2f425b] text-slate-100 px-8 py-8 flex flex-col">
            {/* Avatar + host info */}
            <div className="mb-6">
              <div className="w-12 h-12 rounded-full bg-slate-200/10 border border-slate-100/20 flex items-center justify-center text-lg font-semibold mb-4">
                V
              </div>
              <p className="text-xs font-semibold tracking-[0.28em] uppercase text-slate-200/80">
                Meet with Kowsalya Egadhasi
              </p>
              <p className="mt-1 text-sm font-medium text-slate-50">
                March 2026
              </p>
            </div>

            {/* Calendar */}
            <div className="rounded-3xl bg-gradient-to-b from-sky-500 via-sky-500/90 to-sky-600 px-4 py-4 shadow-md">
              {/* Month title inside card */}
              <div className="flex justify-center mb-3">
                <span className="text-white text-sm font-semibold">
                  March 2026
                </span>
              </div>

              {/* Weekday header row */}
              <div className="grid grid-cols-7 text-[0.65rem] uppercase tracking-[0.16em] text-white/80 mb-1">
                {WEEKDAYS.map((day) => (
                  <div key={day} className="py-1 text-center font-semibold">
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar dates grid */}
              <div className="grid grid-cols-7 gap-y-1 text-xs text-white">
                {(() => {
                  const year = MEETING_MONTH.getFullYear();
                  const month = MEETING_MONTH.getMonth();
                  const daysInMonth = 31;

                  const firstOfMonth = new Date(year, month, 1);
                  // Convert JS Sunday‑based index to Monday‑based (0 = MON)
                  const firstWeekdayIndex = (firstOfMonth.getDay() + 6) % 7;

                  const cells: (Date | null)[] = [];
                  for (let i = 0; i < firstWeekdayIndex; i += 1) {
                    cells.push(null);
                  }
                  for (let day = 1; day <= daysInMonth; day += 1) {
                    cells.push(new Date(year, month, day));
                  }
                  while (cells.length % 7 !== 0) {
                    cells.push(null);
                  }

                  return cells.map((date, index) => {
                    if (!date) {
                      return (
                        <div
                          key={index}
                          className="h-9 flex items-center justify-center"
                        />
                      );
                    }

                    const isDisabled = date < today || isWeekend(date);
                    const isSelected =
                      selectedDate &&
                      selectedDate.toDateString() === date.toDateString();

                    const baseClasses =
                      "h-9 flex items-center justify-center text-[0.8rem] font-medium";

                    let classes = baseClasses;
                    if (isDisabled) {
                      classes +=
                        " text-white/30 cursor-not-allowed line-through";
                    } else if (isSelected) {
                      classes +=
                        " rounded-full bg-white text-slate-900 font-semibold shadow-md shadow-sky-900/40";
                    } else {
                      classes +=
                        " rounded-full text-white hover:bg-white/15 cursor-pointer";
                    }

                    return (
                      <button
                        key={index}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => {
                          setSelectedDate(date);
                          setSelectedTime(undefined);
                        }}
                        className={classes}
                      >
                        {date.getDate()}
                      </button>
                    );
                  });
                })()}
              </div>
            </div>

            {/* Left bottom helper text */}
            <p className="mt-4 text-[0.7rem] text-slate-200/90 leading-relaxed">
              Weekends and past dates are unavailable. Please choose any
              available weekday in March 2026.
            </p>
          </section>

          {/* Right: details + time slots */}
          <section className="w-full md:w-7/12 px-8 py-8 bg-white flex flex-col gap-6">
            {/* Location */}
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-[0.22em] uppercase text-slate-500">
                Meeting location
              </p>
              <div className="flex items-center gap-2 text-sm text-slate-800">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-100 text-sky-500 text-xs">
                  ●
                </span>
                <span>Google Meet</span>
              </div>
            </div>

            {/* Duration */}
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.22em] uppercase text-slate-500">
                Meeting duration
              </p>
              <div className="h-9 rounded-md bg-slate-100 flex items-center px-3 text-sm text-slate-700">
                30 mins
              </div>
            </div>

            {/* Time selection header */}
            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-[0.22em] uppercase text-slate-500">
                What time works best?
              </p>
              <p className="text-sm text-slate-700">
                {selectedDate ? (
                  <>
                    Showing times for{" "}
                    <span className="font-medium">
                      {formattedSelectedDate}
                    </span>
                  </>
                ) : (
                  "Select a date on the calendar to see available times."
                )}
              </p>
            </div>

            {/* Timezone row */}
            <div className="flex items-center justify-between text-xs text-sky-600">
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs font-medium"
              >
                UTC +05:30 New Delhi, Mumbai, Calcutta
                <span className="text-[0.6rem]">▼</span>
              </button>
              <span className="text-slate-400">
                All times in your local time.
              </span>
            </div>

            {/* Time slots list */}
            <div className="mt-2 space-y-2 max-h-72 overflow-y-auto pr-1">
              {TIME_SLOTS.map((slot) => {
                const isSelected = selectedTime === slot;
                const isDisabled = !selectedDate;

                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => {
                      if (!isDisabled) setSelectedTime(slot);
                    }}
                    className={[
                      "w-full h-11 rounded-md border text-sm text-left px-4 flex items-center justify-between transition-colors",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2",
                      isDisabled
                        ? "bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed"
                        : isSelected
                        ? "bg-sky-500 text-white border-sky-500 shadow-sm shadow-sky-400/40"
                        : "bg-white text-slate-800 border-slate-200 hover:bg-sky-50 hover:border-sky-300",
                    ].join(" ")}
                  >
                    <span>{slot}</span>
                    {isSelected && (
                      <span className="text-[0.65rem] uppercase tracking-[0.18em]">
                        Selected
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selected date & time summary + next button */}
            <div className="mt-4 border-t border-slate-200 pt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-slate-700">
                {selectedDate && selectedTime ? (
                  <p>
                    You&apos;re booking{" "}
                    <span className="font-semibold text-slate-900">
                      {formattedSelectedDate} at {selectedTime}
                    </span>
                    .
                  </p>
                ) : selectedDate ? (
                  <p>
                    You chose{" "}
                    <span className="font-semibold text-slate-900">
                      {formattedSelectedDate}
                    </span>
                    . Now pick a time slot.
                  </p>
                ) : (
                  <p>Select a date and time to schedule your meeting.</p>
                )}
              </div>
              <button
                type="button"
                disabled={!canContinueFromTimeStep}
                onClick={() => setStep("info")}
                className={[
                  "mt-2 sm:mt-0 inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-semibold shadow-sm",
                  canContinueFromTimeStep
                    ? "bg-sky-500 text-white hover:bg-sky-600"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed",
                ].join(" ")}
              >
                Next
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Step 2: Your information */}
      {step === "info" && selectedDate && selectedTime && (
        <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl shadow-slate-300/60 px-8 py-8">
          <header className="mb-6">
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-slate-500">
              Your information
            </p>
            <p className="mt-2 text-sm text-slate-700 flex flex-wrap items-center gap-1">
              Monday,{" "}
              <span className="font-semibold text-slate-900">
                {bookingDisplayDate} {selectedTime}
              </span>
              <button
                type="button"
                onClick={() => setStep("time")}
                className="ml-1 text-xs font-semibold text-sky-600 hover:underline"
              >
                Edit
              </button>
            </p>
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-100 text-sky-500 text-[0.55rem]">
                ●
              </span>
              <span>Google Meet</span>
            </div>
          </header>

          <form onSubmit={handleInfoSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  First name<span className="text-red-500"> *</span>
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full h-10 rounded-md border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  Surname<span className="text-red-500"> *</span>
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full h-10 rounded-md border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-700">
                Your email address<span className="text-red-500"> *</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 rounded-md border border-slate-300 px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
              />
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep("time")}
                className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                &lt; Back
              </button>
              <button
                type="submit"
                disabled={!firstName || !lastName || !email}
                className={[
                  "inline-flex items-center justify-center rounded-md px-6 py-2 text-sm font-semibold shadow-sm",
                  firstName && lastName && email
                    ? "bg-sky-500 text-white hover:bg-sky-600"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed",
                ].join(" ")}
              >
                Confirm
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Step 3: Booking confirmed */}
      {step === "confirmed" && selectedDate && selectedTime && (
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl shadow-slate-300/60 px-8 py-10 flex flex-col items-center text-center">
          <div className="mb-6">
            <div className="w-24 h-24 rounded-full bg-sky-50 flex items-center justify-center text-5xl text-sky-500">
              ✓
            </div>
          </div>
          <h1 className="text-xl font-semibold text-slate-900">
            Booking confirmed
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-xs">
            You&apos;re booked with kowsalya Egadhasi. An invitation has been
            emailed to you.
          </p>
          <div className="mt-6 text-sm font-semibold text-slate-900">
            <div>{bookingDisplayDate}</div>
            <div className="mt-1">{selectedTime}</div>
          </div>
        </div>
      )}
    </main>
  );
}