const usd = (digits) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

export const money = (value) => usd(0).format(value || 0);
export const money2 = (value) => usd(2).format(value || 0);

export const signedMoney = (value) => `${value < 0 ? "−" : "+"}${money2(Math.abs(value || 0))}`;

export const percent = (value, total) => `${Math.round((value / (total || 1)) * 100)}%`;

export const shortDate = (date) => date.toLocaleDateString("en-US", { month: "short", day: "numeric" });

export const longDate = (date) =>
  date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

export const greeting = (date) => {
  const h = date.getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};