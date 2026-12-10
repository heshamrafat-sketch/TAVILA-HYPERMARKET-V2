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

export const arCount = (value: string | number): string => {
  const num = Number(value);
  if (!Number.isFinite(num)) return arDigits(value);
  return arDigits(num.toLocaleString("en-US")).replace(/,/g, "٬");
};
