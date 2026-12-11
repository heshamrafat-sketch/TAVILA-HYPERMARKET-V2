/**
 * لينك المنتج المباشر: /p/<id> — الـid ثابت ومش بيتغير لما اسم المنتج يتغير،
 * فالشير اللي اتبعت على واتساب أو فيسبوك بيفضل شغال.
 */
export const productLink = (id: string): string => {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}/p/${encodeURIComponent(id)}`;
};

/**
 * على الموبايل بيفتح شير النظام، وعلى الديسكتوب بينسخ اللينك.
 * بيرجع 'copied' أو 'shared' أو 'failed'.
 */
export const shareProductLink = async (
  id: string,
  name: string
): Promise<'copied' | 'shared' | 'failed'> => {
  const url = productLink(id);
  const nav = typeof navigator !== 'undefined' ? navigator : undefined;
  if (nav && typeof nav.share === 'function') {
    try {
      await nav.share({ title: name, text: name, url });
      return 'shared';
    } catch {
      // المستخدم قفل الشير — بنكمل على النسخ
    }
  }
  try {
    if (nav && nav.clipboard && nav.clipboard.writeText) {
      await nav.clipboard.writeText(url);
      return 'copied';
    }
  } catch {
    // fallback تحت
  }
  try {
    const field = document.createElement('textarea');
    field.value = url;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    document.execCommand('copy');
    document.body.removeChild(field);
    return 'copied';
  } catch {
    return 'failed';
  }
};
