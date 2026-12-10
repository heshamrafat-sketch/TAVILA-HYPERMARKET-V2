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
};

export const isShelfVisible = (item: ShelfCandidate): boolean => {
  const price = item.price;
  const hasPrice =
    typeof price === 'number' && Number.isFinite(price) && price > 0;
  const image = typeof item.image === 'string' ? item.image.trim() : '';
  return hasPrice && image !== '';
};
