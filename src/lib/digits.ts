// أرقام الواجهة العربية كلها هندية (١٢٣)، عشان مفيش شاشة تخلط ٤ مع 4.
// الفاصلة العشرية ٫ وفاصلة الآلاف ٬.
const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

export const arDigits = (value: string | number): string =>
  String(value).replace(/[0-9]/g, (digit) => AR_DIGITS[Number(digit)]);

export const arDecimal = (value: string | number): string => {
  const num = Number(value);
  if (!Number.isFinite(num)) return arDigits(value);
  return arDigits(num.toFixed(1)).replace(".", "٫");
};

/** رقم بأرقام هندية: فاصلة عشرية ٫ وفاصلة آلاف ٬، وبحد أقصى منزلتين. */
export const arNumber = (value: string | number, maxFractionDigits = 2): string => {
  const num = typeof value === "number" ? value : Number(String(value).replace(/[^0-9.-]/g, ""));
  if (!Number.isFinite(num)) return arDigits(String(value));
  const formatted = num.toLocaleString("en-US", { maximumFractionDigits: maxFractionDigits });
  return arDigits(formatted).replace(/,/g, "\u066C").replace(/\./g, "\u066B");
};

export const formatDigits = (
  value: string | number,
  language: "ar" | "en",
  maxFractionDigits = 2
): string => (language === "ar" ? arNumber(value, maxFractionDigits) : String(value));

export const formatTextDigits = (text: string, language: "ar" | "en"): string => {
  if (language !== "ar") return text;
  return text
    .replace(/(\d)\.(\d)/g, "$1\u066B$2")
    .replace(/[0-9]/g, (digit) => AR_DIGITS[Number(digit)]);
};

export const arCount = (value: string | number): string => {
  const num = Number(value);
  if (!Number.isFinite(num)) return arDigits(value);
  return arDigits(num.toLocaleString("en-US")).replace(/,/g, "٬");
};
