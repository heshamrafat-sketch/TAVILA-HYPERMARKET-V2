/**
 * سعر البيع الوحيد اللي بيظهر للعميل: سعر الكتالوج من الداتابيز.
 * سعر البحث (priceResearch) وreferencePrice مراجع داخلية للتسعير وممنوع
 * يظهروا على أي صفحة. أي صفحة بتعرض سعر تستخدم الدالة دي.
 */
export type PriceLike = {
  price?: number | null;
  referencePrice?: number | null;
  cairoReferencePrice?: number | null;
};

export const getSellingPrice = (product: PriceLike): number | null => {
  const price = product.price;
  if (typeof price === 'number' && Number.isFinite(price) && price > 0) {
    return price;
  }
  return null;
};
