import type { SouqStallIcon } from './stalls';

// رندر كل دكان: بيستخدمه السوق والبوابة وشريط الدكاكين في الرئيسية.
export const SHOP_RENDERS: Partial<Record<SouqStallIcon, string>> = {
  fish: '/banners/shops/fish.webp',
  meat: '/banners/shops/meat.webp',
  produce: '/banners/shops/produce.webp',
  dairy: '/banners/shops/dairy.webp',
  grocery: '/banners/shops/grocery.webp',
  drinks: '/banners/shops/drinks.webp',
  coffee: '/banners/shops/coffee.webp',
  frozen: '/banners/shops/frozen.webp',
  bakery: '/banners/shops/bakery.webp',
  pizza: '/banners/shops/pizza.webp',
  sweets: '/banners/shops/sweets.webp',
  cleaning: '/banners/shops/cleaning.webp',
  care: '/banners/shops/care.webp',
  baby: '/banners/shops/baby.webp',
  meal: '/banners/shops/meal.webp',
  // «دكان حاجات تانية» بياخد رندر البقالة زي ما اتقرر.
  other: '/banners/shops/grocery.webp'
};
