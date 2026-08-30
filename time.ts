import type { ToolDefinition } from "@/lib/types";

const TIME_PATTERN = /what('s| is)?\s+time|current time|time in\s+(\w+)/i;

// A small, extendable city -> IANA timezone map. Add more as needed.
const CITY_TIMEZONES: Record<string, string> = {
  tokyo: "Asia/Tokyo",
  delhi: "Asia/Kolkata",
  mumbai: "Asia/Kolkata",
  london: "Europe/London",
  "new york": "America/New_York",
  "los angeles": "America/Los_Angeles",
  paris: "Europe/Paris",
  dubai: "Asia/Dubai",
  singapore: "Asia/Singapore",
  sydney: "Australia/Sydney",
};

export const timeTool: ToolDefinition = {
  name: "time",
  description: "Reports the current time, optionally for a named city.",
  match: (message: string) => TIME_PATTERN.test(message),
  run: (message: string) => {
    const lower = message.toLowerCase();
    const cityMatch = Object.keys(CITY_TIMEZONES).find((city) =>
      lower.includes(city)
    );

    if (cityMatch) {
      const tz = CITY_TIMEZONES[cityMatch];
      const formatted = new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        hour: "numeric",
        minute: "numeric",
        hour12: true,
        weekday: "long",
      }).format(new Date());
      return `Current time in ${cityMatch} (${tz}): ${formatted}`;
    }

    return `Current server time (UTC): ${new Date().toUTCString()}`;
  },
};
