// بيانات تجريبية (ديمو) لنظام النقاط. الأرقام والحركات دي مش حقيقية،
// ومفيش عميل حقيقي وراها. أي شاشة بتقرأ من هنا لازم تقول إنها ديمو.
// الأرقام متسقة مع المعدل الحالي: كل ١ جنيه = نقطة، و٥٠ نقطة = ١ جنيه.
import type { PointsLedgerEntry } from './pointsEngine';

export const DEMO_CUSTOMER = {
  nameAr: 'عميل تجريبي',
  nameEn: 'Demo customer',
  referralCode: 'TAVILA-7F2K',
  joinedAt: '2026-11-28',
  areaAr: 'بورسعيد · الضواحي',
  areaEn: 'Port Said · El Dawahy'
};

export const DEMO_POINTS_LEDGER: PointsLedgerEntry[] = [
  {
    id: 'PL-1',
    date: '2026-11-28T19:20:00+02:00',
    kind: 'earn',
    reason: 'welcome',
    points: 250,
    labelAr: 'مكافأة الترحيب',
    labelEn: 'Welcome bonus',
    demo: true
  },
  {
    id: 'PL-2',
    date: '2026-11-30T13:05:00+02:00',
    kind: 'earn',
    reason: 'order',
    points: 410,
    labelAr: 'أول طلب مسلّم · ORD-103 · ٤١٠ ج',
    labelEn: 'First delivered order · ORD-103 · 410 EGP',
    orderRef: 'ORD-103',
    demo: true
  },
  {
    id: 'PL-3',
    date: '2026-11-30T13:05:00+02:00',
    kind: 'earn',
    reason: 'first_order',
    points: 250,
    labelAr: 'هدية أول طلب · ٢٥٠ نقطة',
    labelEn: 'First-order bonus · 250 points',
    orderRef: 'ORD-103',
    demo: true
  },
  {
    id: 'PL-4',
    date: '2026-12-02T20:15:00+02:00',
    kind: 'earn',
    reason: 'review',
    points: 50,
    labelAr: 'تقييم طلب · ORD-103',
    labelEn: 'Order review · ORD-103',
    orderRef: 'ORD-103',
    demo: true
  },
  {
    id: 'PL-5',
    date: '2026-12-05T18:40:00+02:00',
    kind: 'earn',
    reason: 'order',
    points: 640,
    labelAr: 'طلب مسلّم · ORD-101 · ٦٤٠ ج',
    labelEn: 'Delivered order · ORD-101 · 640 EGP',
    orderRef: 'ORD-101',
    demo: true
  },
  {
    id: 'PL-6',
    date: '2026-12-07T11:10:00+02:00',
    kind: 'earn',
    reason: 'invite',
    points: 250,
    labelAr: 'دعوة صديق · أول طلب لصديقه',
    labelEn: 'Friend invited · their first order',
    demo: true
  },
  {
    id: 'PL-7',
    date: '2026-12-08T21:30:00+02:00',
    kind: 'redeem',
    reason: 'redeem_discount',
    points: 1000,
    labelAr: 'استبدال ١٬٠٠٠ نقطة · خصم ٢٠ ج',
    labelEn: '1,000 points redeemed · 20 EGP off',
    demo: true
  }
];

// أرقام لوحة الإدارة (ديمو) عشان المدير يشوف حجم البرنامج وتكلفته.
export const DEMO_POINTS_STATS = {
  activeMembers: 128,
  newMembersThisMonth: 21,
  pointsIssuedThisMonth: 24500,
  pointsRedeemedThisMonth: 9800,
  invitesSentThisMonth: 37,
  firstOrdersFromInvites: 14,
  /** متوسط قيمة الطلب، بيتحسب عليها تكلفة النقاط */
  averageOrderValue: 355,
  /** قيمة الطلب الكبير اللي بنقيس عليه */
  largeOrderValue: 1000
};
