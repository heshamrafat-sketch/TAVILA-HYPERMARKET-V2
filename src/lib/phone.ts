/** تنسيق أرقام الموبايل: تحويل للصيغة الدولية بدون أي مكتبة خارجية. */
export type NormalizedPhoneResult = {
  raw: string;
  digits: string;
  e164: string;
  telHref: string;
  isValid: boolean;
};

export const normalizeInternationalPhone = (
  rawInput: string | null | undefined,
  defaultCountryCode = '20'
): NormalizedPhoneResult => {
  const raw = String(rawInput || '').trim();
  const digitsOnly = raw.replace(/\D/g, '');

  if (!digitsOnly) {
    return { raw, digits: '', e164: '', telHref: '', isValid: false };
  }

  let normalizedDigits = digitsOnly;
  if (normalizedDigits.startsWith('00')) {
    normalizedDigits = normalizedDigits.slice(2);
  } else if (
    defaultCountryCode === '20' &&
    /^01[0125][0-9]{8}$/.test(normalizedDigits)
  ) {
    normalizedDigits = `20${normalizedDigits.slice(1)}`;
  } else if (
    defaultCountryCode === '20' &&
    /^1[0125][0-9]{8}$/.test(normalizedDigits)
  ) {
    normalizedDigits = `20${normalizedDigits}`;
  }

  const isValid = /^[1-9][0-9]{7,14}$/.test(normalizedDigits);
  const e164 = isValid ? `+${normalizedDigits}` : '';

  return {
    raw,
    digits: normalizedDigits,
    e164,
    telHref: isValid ? `tel:${e164}` : '',
    isValid
  };
};
