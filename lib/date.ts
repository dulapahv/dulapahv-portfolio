const LOCALE = "en-US" as const;
// Content dates are UTC midnight and production renders in UTC; pinning the
// zone keeps local builds and tests from showing a different day.
const TIME_ZONE = "UTC";

// "January 5, 2024"
export const formatLongDate = (date: Date): string =>
  date.toLocaleDateString(LOCALE, {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: TIME_ZONE,
  });

// "Jan 5, 2024"
export const formatShortDate = (date: Date): string =>
  date.toLocaleDateString(LOCALE, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: TIME_ZONE,
  });

// "Jan 2024"
export const formatMonthYear = (date: Date): string =>
  date.toLocaleDateString(LOCALE, {
    month: "short",
    year: "numeric",
    timeZone: TIME_ZONE,
  });

// "Jan"
export const formatMonth = (date: Date): string =>
  date.toLocaleDateString(LOCALE, { month: "short", timeZone: TIME_ZONE });

// "2024-01-05" - for `<time dateTime="">` and structured-data fields
export const toISODate = (date: Date): string =>
  date.toISOString().split("T")[0];

// "2024-01-05/2024-06-30" or "2024-01-05" if no end date
export const formatISODateRange = (startDate: Date, endDate?: Date): string => {
  const start = toISODate(startDate);
  return endDate ? `${start}/${toISODate(endDate)}` : start;
};
