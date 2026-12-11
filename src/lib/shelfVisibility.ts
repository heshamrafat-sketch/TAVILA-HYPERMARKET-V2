/**
 * بوابة العرض: المنتج مش بيتعرض على الرف غير لو له سعر أكبر من صفر وصورة حقيقية.
 * صف من غير سعر أو من غير صورة بيتخفي (مش بيتشال) لحد ما التسعير والصور تخلص،
 * وبيرجع لوحده أول ما ياخد الاتنين.
 *
 * الشرط هنا في مكان واحد، وكل اللي بيقرا الرف بيمر عليه، فالأعداد والشاشات
 * ما يختلفوش أبداً.
 */
export type ShelfCandidate = {
  price?: number | null;
  /** الصورة الخام من السجل، قبل أي صورة بديلة للقسم أو البلاسهولدر. */
  image?: string | null;
  /** «حسب سعر اليوم»: بيتعرض من غير سعر، والسعر بيتحدد من الفرع. */
  availability?: string | null;
};

export const isShelfVisible = (item: ShelfCandidate): boolean => {
  // «حسب سعر اليوم» بيظهر للعميل من غير رقم — السعر بيتأكد وقت التجهيز.
  if (item.availability === 'price_pending') return true;
  const price = item.price;
  const hasPrice =
    typeof price === 'number' && Number.isFinite(price) && price > 0;
  const image = typeof item.image === 'string' ? item.image.trim() : '';
  // البلاسهولدر المحايد بيتخزن كـ data:image/svg+xml. ده مش صورة منتج،
  // حتى لو الصف أخد سعر بعدين. الصور المرفوعة (jpeg/png) بتعدي عادي.
  const isPlaceholder = image.startsWith('data:image/svg+xml');
  return hasPrice && image !== '' && !isPlaceholder;
};
