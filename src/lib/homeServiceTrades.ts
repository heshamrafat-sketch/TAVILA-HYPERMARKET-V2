// المهن اللي بتدخل تحت «خدمات منزلية وصيانة». قايمة بيانات مش كروت متكوّدة،
// عشان تزيد مهن جديدة من غير لمس الواجهة. القيمة اللي بتتخزن هي الـ id.
export type HomeServiceTrade = {
  id: string;
  nameAr: string;
  nameEn: string;
};

export const HOME_SERVICE_TRADES: HomeServiceTrade[] = [
  { id: 'electrician', nameAr: 'كهربائي', nameEn: 'Electrician' },
  { id: 'plumber', nameAr: 'سباك', nameEn: 'Plumber' },
  { id: 'carpenter', nameAr: 'نجار', nameEn: 'Carpenter' },
  { id: 'hvac', nameAr: 'تكييف وتبريد', nameEn: 'AC & refrigeration' },
  { id: 'aluminium', nameAr: 'ألومنيوم', nameEn: 'Aluminium' },
  { id: 'painter', nameAr: 'نقاش', nameEn: 'Painter' },
  { id: 'tiling', nameAr: 'محارة وبلاط', nameEn: 'Plastering & tiling' },
  { id: 'moving', nameAr: 'نقل وأثاث', nameEn: 'Moving & furniture' },
  { id: 'pest_control', nameAr: 'مكافحة حشرات', nameEn: 'Pest control' },
  { id: 'cleaning', nameAr: 'تنظيف', nameEn: 'Cleaning' }
];

export const tradeLabel = (id: string, language: 'ar' | 'en'): string => {
  const found = HOME_SERVICE_TRADES.find((trade) => trade.id === id);
  if (!found) return id;
  return language === 'ar' ? found.nameAr : found.nameEn;
};
