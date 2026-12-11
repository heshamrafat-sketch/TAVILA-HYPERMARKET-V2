// أرقام الواجهة: لاتينية (123) في العربي والإنجليزي، بفاصلة عشرية نقطة (.)
// زي تطبيقات التوصيل الكبيرة. الأسماء القديمة (arDigits/arNumber) سايبينها
// زي ما هي عشان كل الشاشات اللي بتنادي عليها تفضل شغالة، لكنها بقت بترجّع
// أرقام لاتينية — عشان الأرقام ما تختلفش من شاشة لشاشة تاني.
const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

/** توافق للخلف: الأرقام بقت لاتينية، فالدالة بترجّع النص زي ما هو. */
export const arDigits = (value: string | number): string => String(value);

/** رقم بمنزلة عشرية واحدة وبفاصلة نقطة: 18.0 */
export const arDecimal = (value: string | number): string => {
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  return num.toFixed(1);
};

/** رقم لاتيني، فاصلة عشرية نقطة، وبحد أقصى منزلتين. */
export const arNumber = (value: string | number, maxFractionDigits = 2): string => {
  const num = typeof value === "number" ? value : Number(String(value).replace(/[^0-9.-]/g, ""));
  if (!Number.isFinite(num)) return String(value);
  return num.toLocaleString("en-US", { maximumFractionDigits: maxFractionDigits });
};

/**
 * الرقم حسب لغة الواجهة — لاتيني في الحالتين.
 */
export const formatDigits = (
  value: string | number,
  _language: "ar" | "en" = "ar",
  maxFractionDigits = 2
): string => arNumber(value, maxFractionDigits);

/**
 * أرقام جوه نص جاهز (اسم عبوة، سعر وحدة، «600 مل»): الأرقام لاتينية أصلاً،
 * فمفيش أي تحويل مطلوب.
 */
export const formatTextDigits = (text: string, _language: "ar" | "en"): string => text;

/** فلوس: منزلتين دايمًا وبفاصلة نقطة، لاتيني في العربي والإنجليزي. */
export const formatMoneyDigits = (value: number): string =>
  Number.isFinite(Number(value)) ? Number(value).toFixed(2) : "0.00";

export const AR_DIGITS_TABLE = AR_DIGITS;

/** عدد صحيح بفاصلة آلاف لاتينية: 1,250 */
export const arCount = (value: string | number): string => {
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  return num.toLocaleString("en-US");
};
