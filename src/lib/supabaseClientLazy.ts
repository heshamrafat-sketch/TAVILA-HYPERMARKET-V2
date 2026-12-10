/**
 * تحميل عميل Supabase عند الحاجة بس. المتجر بيشتغل من غير المكتبة دي خالص
 * (٣٠٠ كيلو في الحزمة)، وهي بتتحمّل أول ما يبقى فيه نداء حقيقي.
 */
export const getSupabaseClient = async () => {
  const mod = await import('./supabase');
  return mod.supabase;
};
