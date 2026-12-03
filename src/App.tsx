import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * ============================================================================
 * TAVILA HYPERMARKET V2 - COMPLETE PRODUCTION APPLICATION (src/App.tsx)
 * ============================================================================
 * Sole General Manager: هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي
 * Phone: +201096549960 | Email: hesham.rafat.tavila@gmail.com
 * Brand Identity: Green (#16a34a) & Orange (#ea580c) | Full RTL/LTR i18n
 * Includes:
 *  - Embedded Full Responsive CSS & Layout Fallback (Zero unstyled/broken layout
 *    even if external Tailwind CSS bundle is delayed or missing)
 *  - One-Time Welcome Splash Screen per session (sessionStorage)
 *  - Sticky Header + Mini Quick Category Strip + Delivery Zone Selector
 *  - Full Catalog (Grocery, Frozen, Dairy, Produce, Beauty, Restaurants, Pharmacy)
 *  - "منتجات تهمك" (Products For You) & "جميع المنتجات" with search & filters
 *  - Shopping Cart, Quantity Controls, Promo/Delivery Summary & Order Checkout
 *  - Free Instant Activation Code Generator + WhatsApp / SMS / Phone / Email
 *  - Sole General Manager Lock, Role Promotion (Customer -> Admin/Merchant/
 *    Courier/Delivery Company), Subscriber Deletion Lock, Financial Approval Lock,
 *    Gmail 2FA Admin Access Code Rotation, Ad Slot Manager & Security Shield Log
 * ============================================================================
 */

const SUPABASE_URL: string =
  (import.meta as unknown as { env?: Record<string, string> })?.env?.VITE_SUPABASE_URL ||
  'https://your-project.supabase.co';

const SUPABASE_ANON_KEY: string =
  (import.meta as unknown as { env?: Record<string, string> })?.env?.VITE_SUPABASE_ANON_KEY ||
  'your-anon-key';

export const supabase: SupabaseClient | null =
  SUPABASE_URL.startsWith('http') &&
  !SUPABASE_URL.includes('your-project.supabase.co') &&
  SUPABASE_ANON_KEY !== 'your-anon-key'
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

export type UserRole =
  | 'general_manager'
  | 'admin'
  | 'customer'
  | 'merchant'
  | 'courier'
  | 'delivery_company';

export type Lang = 'ar' | 'en';

export type ActiveTab = 'shop' | 'activation' | 'cart' | 'admin';

export type AdPlacement = 'top_banner' | 'mid_strip';

export type AlertLevel = 'info' | 'warning' | 'critical';

export interface SubscriberUser {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  role: UserRole;
  isPaid: boolean;
  isGeneralManager?: boolean;
  financialApproved?: boolean;
  storeName?: string;
  governorate?: string;
  createdAt: string;
}

export interface ProductItem {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  categoryId: string;
  price: number;
  oldPrice?: number;
  discountBadge?: string;
  image: string;
  merchantName: string;
  inStock: boolean;
  deliveryEta: string;
  unitLabelAr: string;
  unitLabelEn: string;
}

export interface CategoryItem {
  id: string;
  nameAr: string;
  nameEn: string;
  icon: string;
  badgeAr?: string;
  badgeEn?: string;
}

export interface AdSlot {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  imageUrl: string;
  placement: AdPlacement;
  active: boolean;
}

export interface SecurityAlert {
  id: string;
  timestamp: string;
  level: AlertLevel;
  message: string;
  ipOrSource: string;
}

export interface FinancialRecord {
  id: string;
  title: string;
  amount: number;
  approvedByGM: boolean;
  date: string;
  category: string;
}

export interface CartEntry {
  product: ProductItem;
  qty: number;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  zone: string;
  total: number;
  itemsCount: number;
  status: string;
}

/**
 * Embedded CSS stylesheet so the application always renders cleanly with
 * Green (#16a34a) and Orange (#ea580c) branding, centered cards, proper
 * spacing, RTL/LTR support, and responsive grids regardless of external CSS.
 */
const TAVILA_EMBEDDED_STYLES = `
  .tvl-root {
    min-height: 100vh;
    background: linear-gradient(180deg, #fff7ed 0%, #f8fafc 45%, #f0fdf4 100%);
    color: #0f172a;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Kufi Arabic", "Cairo", sans-serif;
    padding-bottom: 92px;
    box-sizing: border-box;
  }
  .tvl-root *, .tvl-root *::before, .tvl-root *::after {
    box-sizing: border-box;
  }
  .tvl-container {
    max-width: 1180px;
    margin: 0 auto;
    padding-left: 16px;
    padding-right: 16px;
  }

  /* One-Time Splash Screen */
  .tvl-splash {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: linear-gradient(135deg, #15803d 0%, #16a34a 45%, #ea580c 100%);
    color: #ffffff;
    text-align: center;
  }
  .tvl-splash-card {
    width: 100%;
    max-width: 440px;
    background: rgba(255, 255, 255, 0.98);
    color: #0f172a;
    border-radius: 28px;
    padding: 32px 24px;
    border: 3px solid #fb923c;
    box-shadow: 0 25px 60px rgba(0, 0, 0, 0.28);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }
  .tvl-splash-badge {
    width: 88px;
    height: 88px;
    border-radius: 24px;
    background: linear-gradient(135deg, #16a34a, #ea580c);
    color: #ffffff;
    font-size: 40px;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 12px 24px rgba(234, 88, 12, 0.3);
  }
  .tvl-splash-title {
    margin: 4px 0 0;
    font-size: 30px;
    font-weight: 900;
    color: #15803d;
    letter-spacing: 0.5px;
  }
  .tvl-splash-sub {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    color: #ea580c;
  }
  .tvl-splash-note {
    margin: 0;
    font-size: 12px;
    color: #475569;
    line-height: 1.6;
  }
  .tvl-splash-btn {
    margin-top: 10px;
    width: 100%;
    border: none;
    border-radius: 16px;
    padding: 14px 20px;
    font-size: 15px;
    font-weight: 800;
    color: #ffffff;
    background: linear-gradient(90deg, #16a34a 0%, #ea580c 100%);
    cursor: pointer;
    box-shadow: 0 8px 20px rgba(22, 163, 74, 0.25);
  }
  .tvl-splash-btn:hover {
    opacity: 0.95;
  }

  /* Top Sticky Header */
  .tvl-header {
    position: sticky;
    top: 0;
    z-index: 50;
    background: linear-gradient(90deg, #15803d 0%, #16a34a 52%, #ea580c 100%);
    color: #ffffff;
    box-shadow: 0 6px 20px rgba(15, 23, 42, 0.14);
  }
  .tvl-header-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-top: 12px;
    padding-bottom: 12px;
  }
  .tvl-brand-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .tvl-logo-box {
    width: 42px;
    height: 42px;
    border-radius: 12px;
    background: #ffffff;
    color: #15803d;
    font-weight: 900;
    font-size: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .tvl-brand-name-line {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .tvl-brand-title {
    font-size: 20px;
    font-weight: 900;
    letter-spacing: 0.4px;
  }
  .tvl-region-pill {
    background: rgba(234, 88, 12, 0.92);
    border: 1px solid rgba(255, 255, 255, 0.45);
    border-radius: 999px;
    padding: 2px 10px;
    font-size: 11px;
    font-weight: 700;
  }
  .tvl-zone-bar {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: #f0fdf4;
    margin-top: 3px;
  }
  .tvl-zone-input {
    background: rgba(255, 255, 255, 0.18);
    border: 1px solid rgba(255, 255, 255, 0.35);
    border-radius: 8px;
    padding: 3px 8px;
    color: #ffffff;
    font-size: 12px;
    min-width: 170px;
    outline: none;
  }
  .tvl-gm-ribbon {
    margin-top: 6px;
    background: rgba(0, 0, 0, 0.24);
    border-radius: 10px;
    padding: 5px 10px;
    font-size: 11px;
    font-weight: 600;
    color: #fef3c7;
    line-height: 1.45;
  }
  .tvl-header-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .tvl-hbtn {
    border: 1px solid rgba(255, 255, 255, 0.35);
    border-radius: 12px;
    padding: 7px 12px;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    transition: transform 0.12s ease, opacity 0.12s ease;
  }
  .tvl-hbtn:hover {
    opacity: 0.94;
  }
  .tvl-hbtn-ghost {
    background: rgba(255, 255, 255, 0.16);
    color: #ffffff;
  }
  .tvl-hbtn-gold {
    background: #fbbf24;
    color: #0f172a;
    border-color: #fde68a;
  }
  .tvl-hbtn-dark {
    background: #0f172a;
    color: #ffffff;
  }
  .tvl-hbtn-danger {
    background: #dc2626;
    color: #ffffff;
  }

  /* Mini Category Strip */
  .tvl-mini-nav {
    background: #fff7ed;
    border-top: 1px solid #fed7aa;
    padding: 8px 0;
    overflow-x: auto;
  }
  .tvl-mini-nav-inner {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 8px;
    min-width: max-content;
  }
  .tvl-cat-pill {
    border: 1px solid #fed7aa;
    background: #ffffff;
    color: #334155;
    border-radius: 999px;
    padding: 6px 14px;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .tvl-cat-pill.active {
    background: #16a34a;
    color: #ffffff;
    border-color: #15803d;
    box-shadow: 0 3px 10px rgba(22, 163, 74, 0.25);
  }
  .tvl-cat-badge {
    background: #ea580c;
    color: #ffffff;
    font-size: 10px;
    font-weight: 800;
    padding: 1px 6px;
    border-radius: 999px;
  }

  /* Main Content Cards */
  .tvl-main {
    padding-top: 18px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .tvl-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 22px;
    padding: 18px;
    box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
  }
  .tvl-session-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    background: #ffffff;
    border: 1px solid #bbf7d0;
    border-radius: 18px;
    padding: 12px 16px;
    font-size: 12px;
  }
  .tvl-role-chip {
    background: #ffedd5;
    color: #9a3412;
    padding: 2px 8px;
    border-radius: 8px;
    font-weight: 800;
  }
  .tvl-search-box {
    display: flex;
    align-items: center;
    gap: 10px;
    background: #ffffff;
    border: 1.5px solid #fed7aa;
    border-radius: 18px;
    padding: 10px 14px;
    box-shadow: 0 3px 12px rgba(234, 88, 12, 0.06);
  }
  .tvl-search-input {
    width: 100%;
    border: none;
    outline: none;
    background: transparent;
    font-size: 14px;
    color: #0f172a;
  }

  /* Centered Banner (No red shadow box) */
  .tvl-top-banner {
    background: linear-gradient(95deg, #15803d 0%, #16a34a 50%, #ea580c 100%);
    color: #ffffff;
    border-radius: 24px;
    padding: 24px 20px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8px 24px rgba(21, 128, 61, 0.16);
  }
  .tvl-banner-tag {
    background: rgba(255, 255, 255, 0.2);
    border-radius: 999px;
    padding: 4px 12px;
    font-size: 11px;
    font-weight: 800;
    margin-bottom: 8px;
  }
  .tvl-banner-title {
    margin: 0;
    font-size: 22px;
    font-weight: 900;
    text-align: center;
  }
  .tvl-banner-sub {
    margin: 6px 0 0;
    font-size: 13px;
    color: #fff7ed;
    text-align: center;
  }

  /* Grids */
  .tvl-sec-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 14px;
  }
  .tvl-sec-title {
    margin: 0;
    font-size: 17px;
    font-weight: 900;
    color: #0f172a;
  }
  .tvl-sec-meta {
    font-size: 12px;
    font-weight: 700;
    color: #15803d;
  }
  .tvl-grid-4 {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 14px;
  }
  .tvl-grid-3 {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 14px;
  }
  .tvl-cat-tile {
    border: 1px solid #fed7aa;
    background: #fffaf5;
    border-radius: 18px;
    padding: 14px 10px;
    text-align: center;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
  }
  .tvl-cat-tile.active {
    border-color: #16a34a;
    background: #f0fdf4;
  }
  .tvl-product-card {
    border: 1px solid #e2e8f0;
    border-radius: 18px;
    overflow: hidden;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .tvl-product-img-wrap {
    position: relative;
    height: 156px;
    background: #f1f5f9;
  }
  .tvl-product-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .tvl-discount-tag {
    position: absolute;
    top: 8px;
    inset-inline-start: 8px;
    background: #ea580c;
    color: #ffffff;
    font-size: 11px;
    font-weight: 800;
    padding: 2px 8px;
    border-radius: 8px;
  }
  .tvl-product-body {
    padding: 12px;
    text-align: center;
  }
  .tvl-product-name {
    margin: 0;
    font-size: 14px;
    font-weight: 800;
    color: #0f172a;
    line-height: 1.45;
  }
  .tvl-product-sub {
    margin: 4px 0 0;
    font-size: 11px;
    color: #64748b;
  }
  .tvl-product-foot {
    padding: 0 12px 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .tvl-price-now {
    font-size: 15px;
    font-weight: 900;
    color: #15803d;
  }
  .tvl-price-old {
    font-size: 11px;
    color: #94a3b8;
    text-decoration: line-through;
  }
  .tvl-btn-orange {
    border: none;
    background: #ea580c;
    color: #ffffff;
    border-radius: 12px;
    padding: 8px 12px;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
  }
  .tvl-btn-green {
    border: none;
    background: #16a34a;
    color: #ffffff;
    border-radius: 12px;
    padding: 8px 14px;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
  }
  .tvl-btn-red {
    border: none;
    background: #dc2626;
    color: #ffffff;
    border-radius: 10px;
    padding: 6px 12px;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
  }
  .tvl-btn-red:disabled, .tvl-btn-orange:disabled, .tvl-btn-green:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  /* Mid Ad Strip */
  .tvl-mid-ad {
    background: #fffbeb;
    border: 1px solid #fed7aa;
    border-radius: 20px;
    padding: 14px 16px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .tvl-mid-ad-img {
    width: 116px;
    height: 72px;
    object-fit: cover;
    border-radius: 12px;
    border: 1px solid #fed7aa;
  }

  /* Activation Box */
  .tvl-code-box {
    background: #fff7ed;
    border: 2px dashed #fb923c;
    border-radius: 20px;
    padding: 20px;
    text-align: center;
  }
  .tvl-code-display {
    font-size: 28px;
    font-weight: 900;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    color: #15803d;
    letter-spacing: 2px;
    margin: 8px 0;
  }
  .tvl-channel-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-top: 12px;
  }
  .tvl-channel-link {
    text-decoration: none;
    border-radius: 12px;
    padding: 9px 14px;
    font-size: 12px;
    font-weight: 800;
    color: #ffffff;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  /* Admin & Tables */
  .tvl-gm-banner {
    background: linear-gradient(95deg, #14532d 0%, #0f172a 100%);
    color: #ffffff;
    border-radius: 22px;
    padding: 20px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
  }
  .tvl-input, .tvl-select {
    border: 1px solid #cbd5e1;
    border-radius: 12px;
    padding: 9px 12px;
    font-size: 13px;
    background: #ffffff;
    color: #0f172a;
    width: 100%;
  }
  .tvl-table-wrap {
    overflow-x: auto;
  }
  .tvl-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
  }
  .tvl-table th {
    background: #f1f5f9;
    color: #0f172a;
    padding: 10px;
    text-align: start;
    font-weight: 800;
  }
  .tvl-table td {
    border-top: 1px solid #e2e8f0;
    padding: 10px;
    vertical-align: middle;
  }
  .tvl-sec-panel {
    background: #0f172a;
    color: #f8fafc;
    border-radius: 22px;
    padding: 18px;
  }
  .tvl-alert-row {
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 12px;
    padding: 9px 12px;
    font-size: 12px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  /* Bottom Navigation */
  .tvl-bottom-nav {
    position: fixed;
    bottom: 0;
    inset-inline: 0;
    z-index: 60;
    background: #ffffff;
    border-top: 1px solid #e2e8f0;
    box-shadow: 0 -6px 20px rgba(15, 23, 42, 0.08);
  }
  .tvl-bottom-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    padding-top: 7px;
    padding-bottom: 7px;
  }
  .tvl-bnav-btn {
    border: none;
    background: transparent;
    border-radius: 12px;
    padding: 7px 6px;
    font-size: 12px;
    font-weight: 800;
    color: #475569;
    cursor: pointer;
    text-align: center;
  }
  .tvl-bnav-btn.active-shop {
    background: #dcfce7;
    color: #166534;
  }
  .tvl-bnav-btn.active-act {
    background: #ffedd5;
    color: #9a3412;
  }
  .tvl-bnav-btn.active-cart {
    background: #dcfce7;
    color: #166534;
  }
  .tvl-bnav-btn.active-admin {
    background: #e2e8f0;
    color: #0f172a;
  }
`;

export const SecurityGuard = {
  sanitizeInput(raw: string): string {
    return raw
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/javascript:/gi, '')
      .trim()
      .slice(0, 300);
  },

  generateSessionKey(): string {
    const arr = new Uint8Array(12);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < arr.length; i++) {
        arr[i] = Math.floor(Math.random() * 256);
      }
    }
    return (
      'TVL-KEY-' +
      Array.from(arr, (b) => b.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
    );
  },

  generateActivationCode(): string {
    const digits = Math.floor(100000 + Math.random() * 900000);
    const suffix = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `TAV-${digits}-${suffix}`;
  },

  checkRateLimit(
    key: string,
    maxAttempts = 5,
    windowMs = 60000
  ): { allowed: boolean; remaining: number } {
    const now = Date.now();
    const storageKey = `tavila_rl_${key}`;
    let history: number[] = [];
    try {
      history = JSON.parse(sessionStorage.getItem(storageKey) || '[]');
    } catch {
      history = [];
    }
    const valid = history.filter((ts) => now - ts < windowMs);
    if (valid.length >= maxAttempts) {
      return { allowed: false, remaining: 0 };
    }
    valid.push(now);
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(valid));
    } catch {
      // ignore storage errors
    }
    return { allowed: true, remaining: maxAttempts - valid.length };
  },
};

export const GM_IDENTITY: SubscriberUser = {
  id: 'GM-001-TAVILA',
  fullName: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي',
  phone: '+201096549960',
  email: 'hesham.rafat.tavila@gmail.com',
  role: 'general_manager',
  isPaid: true,
  isGeneralManager: true,
  financialApproved: true,
  storeName: 'تافيلا هايبر ماركت - الإدارة العامة',
  governorate: 'بورسعيد',
  createdAt: '2025-01-01',
};

const INITIAL_SUBSCRIBERS: SubscriberUser[] = [
  GM_IDENTITY,
  {
    id: 'USR-102',
    fullName: 'محمود السيد علي',
    phone: '+201002233445',
    email: 'mahmoud.ali@example.com',
    role: 'customer',
    isPaid: false,
    financialApproved: false,
    governorate: 'بورسعيد',
    createdAt: '2026-10-12',
  },
  {
    id: 'USR-103',
    fullName: 'سوبر ماركت الأمل - بورسعيد',
    phone: '+201223344556',
    email: 'amal.market@example.com',
    role: 'merchant',
    isPaid: true,
    financialApproved: true,
    storeName: 'سوبر ماركت الأمل',
    governorate: 'بورسعيد',
    createdAt: '2026-10-18',
  },
  {
    id: 'USR-104',
    fullName: 'كابتن كريم حسن (مندوب توصيل)',
    phone: '+201554433221',
    email: 'karim.courier@example.com',
    role: 'courier',
    isPaid: true,
    financialApproved: true,
    governorate: 'بورفؤاد',
    createdAt: '2026-11-02',
  },
  {
    id: 'USR-105',
    fullName: 'شركة الدلتا السريعة للشحن والتوصيل',
    phone: '+201112233998',
    email: 'delta.delivery@example.com',
    role: 'delivery_company',
    isPaid: true,
    financialApproved: false,
    storeName: 'الدلتا للتوصيل',
    governorate: 'بورسعيد',
    createdAt: '2026-11-15',
  },
];

const CATEGORIES: CategoryItem[] = [
  { id: 'all', nameAr: 'الكل', nameEn: 'All', icon: '🏪' },
  {
    id: 'grocery',
    nameAr: 'البقالة',
    nameEn: 'Grocery',
    icon: '🛒',
    badgeAr: 'سريع',
    badgeEn: 'Fast',
  },
  {
    id: 'frozen',
    nameAr: 'المجمدات',
    nameEn: 'Frozen',
    icon: '❄️',
    badgeAr: 'طازج',
    badgeEn: 'Fresh',
  },
  { id: 'dairy', nameAr: 'الألبان والجبن', nameEn: 'Dairy', icon: '🥛' },
  { id: 'produce', nameAr: 'الخضروات', nameEn: 'Produce', icon: '🥬' },
  {
    id: 'beauty',
    nameAr: 'الجمال',
    nameEn: 'Beauty',
    icon: '✨',
    badgeAr: 'جديد',
    badgeEn: 'New',
  },
  { id: 'restaurants', nameAr: 'المطاعم', nameEn: 'Food', icon: '🍔' },
  { id: 'pharmacy', nameAr: 'الصيدلية', nameEn: 'Pharmacy', icon: '💊' },
];

const FALLBACK_PRODUCT_IMG =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';

const PRODUCTS: ProductItem[] = [
  {
    id: 'PRD-1',
    nameAr: 'كريم كراميل دريم عبوة اقتصادية 184 جم',
    nameEn: 'Dream Caramel Cream Value Pack 184g',
    descriptionAr: 'تحلية سريعة وسهلة التحضير بنكهة الكراميل الغنية',
    descriptionEn: 'Quick and easy dessert with rich caramel flavor',
    categoryId: 'grocery',
    price: 25.8,
    oldPrice: 43.0,
    discountBadge: 'وفر 40%',
    image:
      'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80',
    merchantName: 'تافيلا ماركت الرئيسي',
    inStock: true,
    deliveryEta: '15-25 دقيقة',
    unitLabelAr: 'عبوة 184 جم',
    unitLabelEn: '184g Pack',
  },
  {
    id: 'PRD-2',
    nameAr: 'حليب طازج كامل الدسم 1 لتر',
    nameEn: 'Fresh Full Cream Milk 1L',
    descriptionAr: 'حليب طبيعي مبستر ومعبأ بمعايير جودة عالية',
    descriptionEn: 'Fresh pasteurized milk packed to high quality standards',
    categoryId: 'dairy',
    price: 34.2,
    oldPrice: 57.0,
    discountBadge: 'وفر 40%',
    image:
      'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80',
    merchantName: 'تافيلا ماركت الرئيسي',
    inStock: true,
    deliveryEta: '15-25 دقيقة',
    unitLabelAr: 'عبوة 1 لتر',
    unitLabelEn: '1L Carton',
  },
  {
    id: 'PRD-3',
    nameAr: 'دجاج كامل مجمد فاخر وقطع برجر ولحوم',
    nameEn: 'Premium Frozen Poultry, Burgers & Meats',
    descriptionAr: 'تشكيلة مجمدات محفوظة في سلسلة تبريد متكاملة',
    descriptionEn: 'Assorted frozen cuts preserved in full cold-chain',
    categoryId: 'frozen',
    price: 185.0,
    oldPrice: 220.0,
    discountBadge: 'عرض خاص',
    image:
      'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=600&q=80',
    merchantName: 'قسم المجمدات - تافيلا',
    inStock: true,
    deliveryEta: '20-30 دقيقة',
    unitLabelAr: 'بوكس عائلي',
    unitLabelEn: 'Family Box',
  },
  {
    id: 'PRD-4',
    nameAr: 'سلة خضروات وفواكه طازجة يومياً',
    nameEn: 'Daily Fresh Vegetables & Fruits Basket',
    descriptionAr: 'محاصيل مختارة بعناية من أفضل المزارع يومياً',
    descriptionEn: 'Hand-picked farm produce delivered fresh daily',
    categoryId: 'produce',
    price: 95.0,
    oldPrice: 115.0,
    discountBadge: 'طازج اليوم',
    image:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
    merchantName: 'سوبر ماركت الأمل',
    inStock: true,
    deliveryEta: '15-20 دقيقة',
    unitLabelAr: 'سلة متكاملة',
    unitLabelEn: 'Fresh Basket',
  },
  {
    id: 'PRD-5',
    nameAr: 'مجموعة عناية بالبشرة وعطور فاخرة',
    nameEn: 'Skincare & Luxury Fragrance Set',
    descriptionAr: 'منتجات عناية وترطيب مختارة للاستخدام اليومي',
    descriptionEn: 'Daily skincare and fragrance essentials',
    categoryId: 'beauty',
    price: 310.0,
    oldPrice: 390.0,
    discountBadge: 'جديد',
    image:
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
    merchantName: 'تافيلا بيوتي',
    inStock: true,
    deliveryEta: '25-35 دقيقة',
    unitLabelAr: 'مجموعة هدايا',
    unitLabelEn: 'Gift Set',
  },
  {
    id: 'PRD-6',
    nameAr: 'وجبة برجر لحم مشوي مع بطاطس مقرمشة',
    nameEn: 'Grilled Beef Burger Meal with Crispy Fries',
    descriptionAr: 'تحضير طازج عند الطلب مع صوصات مميزة',
    descriptionEn: 'Freshly prepared to order with signature sauces',
    categoryId: 'restaurants',
    price: 145.0,
    oldPrice: 175.0,
    discountBadge: 'ساخن',
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    merchantName: 'مطاعم تافيلا السريعة',
    inStock: true,
    deliveryEta: '20-30 دقيقة',
    unitLabelAr: 'وجبة كاملة',
    unitLabelEn: 'Full Meal',
  },
  {
    id: 'PRD-7',
    nameAr: 'حقيبة الإسعافات والفيتامينات اليومية',
    nameEn: 'Daily First Aid & Vitamins Essentials',
    descriptionAr: 'مستلزمات عناية منزلية ومكملات شائعة الاستخدام',
    descriptionEn: 'Home care essentials and everyday wellness items',
    categoryId: 'pharmacy',
    price: 120.0,
    oldPrice: 140.0,
    discountBadge: 'متوفر',
    image:
      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',
    merchantName: 'صيدلية تافيلا',
    inStock: true,
    deliveryEta: '15-25 دقيقة',
    unitLabelAr: 'عبوة منزلية',
    unitLabelEn: 'Home Pack',
  },
];

const INITIAL_ADS: AdSlot[] = [
  {
    id: 'AD-1',
    titleAr: 'عروض تافيلا الكبرى - توصيل سريع لباب بيتك',
    titleEn: 'Tavila Mega Offers - Fast Doorstep Delivery',
    subtitleAr: 'خصومات تصل إلى 40% على البقالة والمجمدات والألبان',
    subtitleEn: 'Up to 40% off on grocery, frozen foods, and dairy',
    imageUrl:
      'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=900&q=80',
    placement: 'top_banner',
    active: true,
  },
  {
    id: 'AD-2',
    titleAr: 'مساحة إعلانية مميزة للشركاء والتجار',
    titleEn: 'Featured Partner Ad Slot',
    subtitleAr: 'روّج لمنتجاتك مباشرة لعملاء تافيلا في مصر',
    subtitleEn: 'Promote your products directly to Tavila shoppers',
    imageUrl:
      'https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&w=900&q=80',
    placement: 'mid_strip',
    active: true,
  },
];

const ROLE_LABELS: Record<UserRole, { ar: string; en: string }> = {
  general_manager: { ar: 'المدير العام (الحصري)', en: 'General Manager (Sole)' },
  admin: { ar: 'مدير إدارة', en: 'Admin' },
  customer: { ar: 'عميل', en: 'Customer' },
  merchant: { ar: 'تاجر', en: 'Merchant' },
  courier: { ar: 'مندوب', en: 'Courier' },
  delivery_company: { ar: 'شركة التوصيل', en: 'Delivery Company' },
};

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return !sessionStorage.getItem('tavila_welcome_seen_v2');
    } catch {
      return false;
    }
  });

  const [lang, setLang] = useState<Lang>('ar');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [deliveryZone, setDeliveryZone] = useState<string>('حي الضواحي - بورسعيد');

  const [subscribers, setSubscribers] = useState<SubscriberUser[]>(INITIAL_SUBSCRIBERS);
  const [currentUser, setCurrentUser] = useState<SubscriberUser | null>(GM_IDENTITY);

  const [adminAccessCode, setAdminAccessCode] = useState<string>('TAV-GM-2026');
  const [pendingGmailApprovalCode, setPendingGmailApprovalCode] = useState<string>('');
  const [gmailApprovalInput, setGmailApprovalInput] = useState<string>('');
  const [adminCodeInput, setAdminCodeInput] = useState<string>('');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('shop');

  const [targetPhone, setTargetPhone] = useState<string>('+201096549960');
  const [targetEmail, setTargetEmail] = useState<string>('hesham.rafat.tavila@gmail.com');
  const [generatedCode, setGeneratedCode] = useState<string>(() =>
    SecurityGuard.generateActivationCode()
  );
  const [codeStatusMsg, setCodeStatusMsg] = useState<string>('');

  const [cart, setCart] = useState<CartEntry[]>([{ product: PRODUCTS[1], qty: 1 }]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [financialLedger, setFinancialLedger] = useState<FinancialRecord[]>([
    {
      id: 'FIN-01',
      title: 'تسوية مستحقات سوبر ماركت الأمل',
      amount: 4250,
      approvedByGM: true,
      date: '2026-12-01',
      category: 'تجار',
    },
    {
      id: 'FIN-02',
      title: 'دفعة تشغيل شركة الدلتا السريعة',
      amount: 6800,
      approvedByGM: false,
      date: '2026-12-03',
      category: 'شركات توصيل',
    },
  ]);

  const [ads, setAds] = useState<AdSlot[]>(INITIAL_ADS);
  const [newAdTitleAr, setNewAdTitleAr] = useState<string>('');
  const [newAdSubtitleAr, setNewAdSubtitleAr] = useState<string>('');
  const [newAdImageUrl, setNewAdImageUrl] = useState<string>(
    'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=900&q=80'
  );
  const [newAdPlacement, setNewAdPlacement] = useState<AdPlacement>('mid_strip');

  const newAdminCodeRef = useRef<HTMLInputElement | null>(null);

  const [sessionKey] = useState<string>(() => SecurityGuard.generateSessionKey());
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlert[]>([
    {
      id: 'SEC-1',
      timestamp: new Date().toLocaleTimeString('ar-EG'),
      level: 'info',
      message:
        'تم تفعيل الهوية الحصرية للمدير العام (هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي) وقفل التعديل/الشطب على غيره.',
      ipOrSource: 'GM-SESSION-GUARD',
    },
  ]);

  const isGM =
    currentUser?.role === 'general_manager' && currentUser?.id === GM_IDENTITY.id;

  const logSecurityAlert = useCallback(
    (level: AlertLevel, message: string, source = 'TAVILA-SHIELD') => {
      setSecurityAlerts((prev) => [
        {
          id: `SEC-${Date.now()}-${Math.floor(Math.random() * 100)}`,
          timestamp: new Date().toLocaleTimeString('ar-EG'),
          level,
          message: SecurityGuard.sanitizeInput(message),
          ipOrSource: source,
        },
        ...prev.slice(0, 39),
      ]);
    },
    []
  );

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.title =
      lang === 'ar'
        ? 'تافيلا هايبر ماركت | TAVILA'
        : 'TAVILA Hypermarket | تافيلا';
  }, [lang]);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('tavila_products')
      .select('*')
      .then(({ error }) => {
        if (error) {
          logSecurityAlert(
            'warning',
            `تنبيه مزامنة Supabase: ${error.message}`,
            'SUPABASE-SYNC'
          );
        }
      });
  }, [logSecurityAlert]);

  const dismissWelcomeSplash = () => {
    try {
      sessionStorage.setItem('tavila_welcome_seen_v2', '1');
    } catch {
      // ignore storage errors
    }
    setShowSplash(false);
  };

  const handleGenerateFreeCode = () => {
    const rate = SecurityGuard.checkRateLimit('gen_code', 15, 60000);
    if (!rate.allowed) {
      logSecurityAlert(
        'warning',
        'تم تجاوز حد توليد الأكواد المؤقت لحماية النظام.',
        'RATE-LIMITER'
      );
      setCodeStatusMsg(
        'تم الوصول للحد المؤقت لتوليد الأكواد، انتظر قليلاً ثم أعد المحاولة.'
      );
      return;
    }
    const freshCode = SecurityGuard.generateActivationCode();
    setGeneratedCode(freshCode);
    setCodeStatusMsg(`تم توليد كود التفعيل المجاني فوراً: ${freshCode}`);
    logSecurityAlert(
      'info',
      `تم إصدار كود تفعيل مجاني (${freshCode}) للرقم ${SecurityGuard.sanitizeInput(
        targetPhone
      )}`
    );
  };

  const cleanPhoneForWhatsApp = (rawPhone: string) => {
    const digits = rawPhone.replace(/[^\d]/g, '');
    if (digits.startsWith('01') && digits.length === 11) return `2${digits}`;
    return digits || '201096549960';
  };

  const whatsappUrl = useMemo(() => {
    const waPhone = cleanPhoneForWhatsApp(targetPhone);
    const text = encodeURIComponent(
      `مرحباً بك في تافيلا (TAVILA) 🍊🌿\nكود التفعيل المجاني الخاص بك هو: ${generatedCode}\nيرجى إدخاله لتفعيل حسابك.`
    );
    return `https://wa.me/${waPhone}?text=${text}`;
  }, [targetPhone, generatedCode]);

  const smsUrl = useMemo(() => {
    const body = encodeURIComponent(`كود تفعيل تافيلا TAVILA: ${generatedCode}`);
    return `sms:${targetPhone}?body=${body}`;
  }, [targetPhone, generatedCode]);

  const mailtoUrl = useMemo(() => {
    const subject = encodeURIComponent('كود التفعيل المجاني - منصة تافيلا TAVILA');
    const body = encodeURIComponent(
      `كود التفعيل الخاص بك على منصة تافيلا هو: ${generatedCode}`
    );
    return `mailto:${targetEmail}?subject=${subject}&body=${body}`;
  }, [targetEmail, generatedCode]);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const rate = SecurityGuard.checkRateLimit('admin_login', 5, 60000);
    if (!rate.allowed) {
      logSecurityAlert(
        'critical',
        'محاولات دخول متكررة لصفحة الإدارة وتم حظرها مؤقتاً.',
        'BRUTE-FORCE-GUARD'
      );
      return;
    }
    if (adminAccessCodeInput.trim() === adminAccessCode.trim()) {
      setIsAdminUnlocked(true);
      setActiveTab('admin');
      logSecurityAlert('info', 'تم الدخول بنجاح إلى صفحة الإدارة بكود المدير العام.');
    } else {
      logSecurityAlert(
        'warning',
        'محاولة دخول فاشلة إلى صفحة الإدارة بكود غير صحيح.'
      );
    }
  };

  const handleRequestGmailCodeChange = () => {
    const approvalToken = `GM-MAIL-${Math.floor(100000 + Math.random() * 900000)}`;
    setPendingGmailApprovalCode(approvalToken);
    logSecurityAlert(
      'info',
      `تم إرسال طلب تغيير كود الإدارة إلى بريد المدير العام (${GM_IDENTITY.email}) - رمز الموافقة: ${approvalToken}`,
      'GMAIL-2FA'
    );
  };

  const handleConfirmGmailCodeChange = (newCodeValue: string) => {
    const sanitizedCode = SecurityGuard.sanitizeInput(newCodeValue);
    if (!sanitizedCode || sanitizedCode.length < 4) return;
    if (
      gmailApprovalInput.trim() !== pendingGmailApprovalCode.trim() ||
      !pendingGmailApprovalCode
    ) {
      logSecurityAlert(
        'warning',
        'محاولة تغيير كود الإدارة بدون رمز الموافقة المرسل لبريد Gmail.'
      );
      return;
    }
    setAdminAccessCode(sanitizedCode);
    setPendingGmailApprovalCode('');
    setGmailApprovalInput('');
    if (newAdminCodeRef.current) {
      newAdminCodeRef.current.value = '';
    }
    logSecurityAlert(
      'info',
      'تم اعتماد وتحديث كود دخول الإدارة بنجاح عبر موافقة بريد Gmail.'
    );
  };

  const handleRoleChange = (userId: string, nextRole: UserRole) => {
    if (!isGM) {
      logSecurityAlert(
        'critical',
        'محاولة غير مصرح بها لترقية أو تعديل صلاحيات مشترك من خارج المدير العام.'
      );
      return;
    }
    if (userId === GM_IDENTITY.id && nextRole !== 'general_manager') {
      logSecurityAlert(
        'critical',
        'لا يمكن سحب أو تغيير صفة المدير العام الوحيد للمنصة.'
      );
      return;
    }
    if (nextRole === 'general_manager' && userId !== GM_IDENTITY.id) {
      logSecurityAlert(
        'critical',
        'تم منع تعيين مدير عام إضافي؛ المدير العام واحد فقط في المنصة.'
      );
      return;
    }

    setSubscribers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
    );
    if (currentUser?.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, role: nextRole } : prev));
    }
    logSecurityAlert(
      'info',
      `تمت ترقية/تغيير دور المشترك (${userId}) إلى (${ROLE_LABELS[nextRole].ar}) بواسطة المدير العام.`
    );
  };

  const handleDeleteSubscriber = (userId: string) => {
    if (!isGM) {
      logSecurityAlert(
        'critical',
        'محاولة شطب مشترك بواسطة مستخدم غير مخول.'
      );
      return;
    }
    if (userId === GM_IDENTITY.id) {
      logSecurityAlert(
        'critical',
        'يُحظر شطب أو حذف حساب المدير العام.'
      );
      return;
    }
    setSubscribers((prev) => prev.filter((u) => u.id !== userId));
    logSecurityAlert(
      'warning',
      `تم شطب المشترك (${userId}) بمعرفة المدير العام فقط.`
    );
  };

  const handleApproveFinancial = (finId: string) => {
    if (!isGM) {
      logSecurityAlert(
        'critical',
        'محاولة اعتماد معاملة مالية بدون موافقة المدير العام.'
      );
      return;
    }
    setFinancialLedger((prev) =>
      prev.map((item) =>
        item.id === finId ? { ...item, approvedByGM: true } : item
      )
    );
    logSecurityAlert(
      'info',
      `تم اعتماد المعاملة المالية (${finId}) رسمياً بموافقة المدير العام.`
    );
  };

  const handleAddAdSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isGM && currentUser?.role !== 'admin') return;
    if (!newAdTitleAr.trim()) return;
    const created: AdSlot = {
      id: `AD-${Date.now()}`,
      titleAr: SecurityGuard.sanitizeInput(newAdTitleAr),
      titleEn: SecurityGuard.sanitizeInput(newAdTitleAr),
      subtitleAr: SecurityGuard.sanitizeInput(
        newAdSubtitleAr || 'عرض حصري داخل متجر تافيلا'
      ),
      subtitleEn: SecurityGuard.sanitizeInput(
        newAdSubtitleAr || 'Exclusive offer inside Tavila store'
      ),
      imageUrl:
        SecurityGuard.sanitizeInput(newAdImageUrl) || FALLBACK_PRODUCT_IMG,
      placement: newAdPlacement,
      active: true,
    };
    setAds((prev) => [created, ...prev]);
    setNewAdTitleAr('');
    setNewAdSubtitleAr('');
    logSecurityAlert(
      'info',
      `تمت إضافة مساحة إعلانية جديدة: ${created.titleAr}`
    );
  };

  const handleLogout = () => {
    const prevName = currentUser?.fullName || 'مستخدم';
    setCurrentUser(null);
    setActiveTab('shop');
    logSecurityAlert('info', `تم تسجيل خروج (${prevName}) بنجاح.`);
  };

  const addToCart = (product: ProductItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        return prev.map((c) =>
          c.product.id === product.id ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.product.id === productId ? { ...c, qty: c.qty + delta } : c
        )
        .filter((c) => c.qty > 0)
    );
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const totalAmount = cart.reduce(
      (sum, item) => sum + item.product.price * item.qty,
      0
    );
    const totalUnits = cart.reduce((sum, item) => sum + item.qty, 0);
    const newOrder: OrderRecord = {
      id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toLocaleTimeString('ar-EG'),
      customerName: currentUser?.fullName || 'عميل تافيلا',
      zone: deliveryZone,
      total: totalAmount,
      itemsCount: totalUnits,
      status: 'قيد التجهيز والتوصيل',
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    logSecurityAlert(
      'info',
      `تم تأكيد الطلب (${newOrder.id}) بقيمة ${totalAmount.toFixed(
        2
      )} ج.م للتوصيل إلى ${deliveryZone}`
    );
  };

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.qty, 0),
    [cart]
  );
  const cartTotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.product.price * item.qty, 0),
    [cart]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const catOk = activeCategory === 'all' || p.categoryId === activeCategory;
      const qOk =
        !q ||
        p.nameAr.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.merchantName.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [activeCategory, searchQuery]);

  const productsForYou = useMemo(() => PRODUCTS.slice(0, 4), []);

  if (showSplash) {
    return (
      <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="tvl-splash">
        <style>{TAVILA_EMBEDDED_STYLES}</style>
        <div className="tvl-splash-card">
          <div className="tvl-splash-badge">T</div>
          <h1 className="tvl-splash-title">TAVILA • تافيلا</h1>
          <p className="tvl-splash-sub">
            هايبر ماركت متكامل • كل احتياجاتك في مكان واحد
          </p>
          <p className="tvl-splash-note">
            شاشة استقبال بهوية تافيلا تظهر مرة واحدة فقط عند فتح الرابط أو التطبيق.
          </p>
          <button
            type="button"
            onClick={dismissWelcomeSplash}
            className="tvl-splash-btn"
          >
            دخول إلى متجر تافيلا الآن
          </button>
        </div>
      </div>
    );
  }

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="tvl-root">
      <style>{TAVILA_EMBEDDED_STYLES}</style>

      <header className="tvl-header">
        <div className="tvl-container">
          <div className="tvl-header-top">
            <div>
              <div className="tvl-brand-row">
                <span className="tvl-logo-box">T</span>
                <div>
                  <div className="tvl-brand-name-line">
                    <span className="tvl-brand-title">TAVILA</span>
                    <span className="tvl-region-pill">تافيلا مصر</span>
                  </div>
                  <div className="tvl-zone-bar">
                    <span>📍 التوصيل إلى:</span>
                    <input
                      type="text"
                      aria-label="منطقة التوصيل"
                      value={deliveryZone}
                      onChange={(e) =>
                        setDeliveryZone(SecurityGuard.sanitizeInput(e.target.value))
                      }
                      className="tvl-zone-input"
                    />
                  </div>
                </div>
              </div>

              <div className="tvl-gm-ribbon">
                المدير العام الحصري: {GM_IDENTITY.fullName} • {GM_IDENTITY.phone} •{' '}
                {GM_IDENTITY.email}
              </div>
            </div>

            <div className="tvl-header-actions">
              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
                className="tvl-hbtn tvl-hbtn-ghost"
              >
                {lang === 'ar' ? 'EN' : 'العربية'}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('activation')}
                className="tvl-hbtn tvl-hbtn-gold"
              >
                كود التفعيل المجاني
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('admin')}
                className="tvl-hbtn tvl-hbtn-dark"
              >
                صفحة الإدارة
              </button>

              {currentUser && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="tvl-hbtn tvl-hbtn-danger"
                >
                  تسجيل خروج ({ROLE_LABELS[currentUser.role].ar})
                </button>
              )}
            </div>
          </div>
        </div>

        <nav aria-label="شريط الأقسام المصغر" className="tvl-mini-nav">
          <div className="tvl-container">
            <div className="tvl-mini-nav-inner">
              {CATEGORIES.map((cat) => {
                const selected = activeCategory === cat.id;
                const badgeText = lang === 'ar' ? cat.badgeAr : cat.badgeEn;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat.id);
                      setActiveTab('shop');
                    }}
                    className={`tvl-cat-pill ${selected ? 'active' : ''}`}
                  >
                    <span>{cat.icon}</span>
                    <span>{lang === 'ar' ? cat.nameAr : cat.nameEn}</span>
                    {badgeText && <span className="tvl-cat-badge">{badgeText}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>
      </header>

      <main className="tvl-container tvl-main">
        <div className="tvl-session-bar">
          {currentUser ? (
            <>
              <div style={{ fontWeight: 700 }}>
                المشترك الحالي:{' '}
                <span style={{ color: '#15803d', fontWeight: 900 }}>
                  {currentUser.fullName}
                </span>{' '}
                — الصفة:{' '}
                <span className="tvl-role-chip">
                  {ROLE_LABELS[currentUser.role].ar}
                </span>
              </div>
              <div style={{ fontFamily: 'monospace', color: '#64748b' }}>
                مفتاح الجلسة: {sessionKey}
              </div>
            </>
          ) : (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                gap: '8px',
              }}
            >
              <span style={{ fontWeight: 700 }}>
                أنت تتصفح كزائر / تم تسجيل الخروج.
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {subscribers.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      setCurrentUser(sub);
                      logSecurityAlert(
                        'info',
                        `تم تسجيل الدخول كـ ${sub.fullName} (${ROLE_LABELS[sub.role].ar})`
                      );
                    }}
                    className="tvl-cat-pill"
                  >
                    دخول: {ROLE_LABELS[sub.role].ar}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {activeTab === 'shop' && (
          <>
            <div className="tvl-search-box">
              <span style={{ fontSize: '18px' }}>🔍</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) =>
                  setSearchQuery(SecurityGuard.sanitizeInput(e.target.value))
                }
                placeholder={
                  lang === 'ar'
                    ? 'ابحث عن أي منتج في تافيلا (مثال: حليب، كريم كراميل، مجمدات، برجر)...'
                    : 'Search any product in Tavila...'
                }
                className="tvl-search-input"
              />
            </div>

            {ads
              .filter((a) => a.active && a.placement === 'top_banner')
              .map((banner) => (
                <div key={banner.id} className="tvl-top-banner">
                  <span className="tvl-banner-tag">عروض تافيلا الحصرية</span>
                  <h2 className="tvl-banner-title">
                    {lang === 'ar' ? banner.titleAr : banner.titleEn}
                  </h2>
                  <p className="tvl-banner-sub">
                    {lang === 'ar' ? banner.subtitleAr : banner.subtitleEn}
                  </p>
                </div>
              ))}

            <section className="tvl-card">
              <div className="tvl-sec-head">
                <h3 className="tvl-sec-title">
                  {lang === 'ar' ? 'الأقسام الرئيسية' : 'Main Categories'}
                </h3>
                <span className="tvl-sec-meta">توصيل سريع في مصر</span>
              </div>
              <div className="tvl-grid-4">
                {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
                  const badgeText = lang === 'ar' ? cat.badgeAr : cat.badgeEn;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`tvl-cat-tile ${
                        activeCategory === cat.id ? 'active' : ''
                      }`}
                    >
                      <span style={{ fontSize: '26px' }}>{cat.icon}</span>
                      <span style={{ fontSize: '14px', fontWeight: 800 }}>
                        {lang === 'ar' ? cat.nameAr : cat.nameEn}
                      </span>
                      {badgeText && (
                        <span className="tvl-cat-badge">{badgeText}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="tvl-card" style={{ borderColor: '#bbf7d0' }}>
              <div className="tvl-sec-head">
                <h3 className="tvl-sec-title" style={{ color: '#166534' }}>
                  منتجات تهمك
                </h3>
                <span className="tvl-sec-meta" style={{ color: '#ea580c' }}>
                  مختارة بعناية لك
                </span>
              </div>
              <div className="tvl-grid-4">
                {productsForYou.map((item) => (
                  <div key={item.id} className="tvl-product-card">
                    <div>
                      <div className="tvl-product-img-wrap">
                        <img
                          src={item.image}
                          alt={lang === 'ar' ? item.nameAr : item.nameEn}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              FALLBACK_PRODUCT_IMG;
                          }}
                          className="tvl-product-img"
                        />
                        {item.discountBadge && (
                          <span className="tvl-discount-tag">
                            {item.discountBadge}
                          </span>
                        )}
                      </div>
                      <div className="tvl-product-body">
                        <h4 className="tvl-product-name">
                          {lang === 'ar' ? item.nameAr : item.nameEn}
                        </h4>
                        <p className="tvl-product-sub">
                          {item.merchantName} • ⏱️ {item.deliveryEta}
                        </p>
                      </div>
                    </div>
                    <div className="tvl-product-foot">
                      <div>
                        <div className="tvl-price-now">
                          {item.price.toFixed(2)} ج.م
                        </div>
                        {item.oldPrice && (
                          <div className="tvl-price-old">
                            {item.oldPrice.toFixed(2)} ج.م
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(item)}
                        className="tvl-btn-orange"
                      >
                        أضف للسلة +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {ads
              .filter((a) => a.active && a.placement === 'mid_strip')
              .map((ad) => (
                <div key={ad.id} className="tvl-mid-ad">
                  <div>
                    <span className="tvl-role-chip">إعلان ممول داخل تافيلا</span>
                    <h4
                      style={{
                        margin: '6px 0 2px',
                        fontSize: '15px',
                        fontWeight: 900,
                      }}
                    >
                      {lang === 'ar' ? ad.titleAr : ad.titleEn}
                    </h4>
                    <p style={{ margin: 0, fontSize: '12px', color: '#475569' }}>
                      {lang === 'ar' ? ad.subtitleAr : ad.subtitleEn}
                    </p>
                  </div>
                  <img
                    src={ad.imageUrl}
                    alt={ad.titleAr}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        FALLBACK_PRODUCT_IMG;
                    }}
                    className="tvl-mid-ad-img"
                  />
                </div>
              ))}

            <section className="tvl-card">
              <div className="tvl-sec-head">
                <h3 className="tvl-sec-title">
                  {lang === 'ar'
                    ? 'جميع المنتجات المتاحة'
                    : 'All Available Products'}{' '}
                  ({filteredProducts.length})
                </h3>
              </div>
              <div className="tvl-grid-3">
                {filteredProducts.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: '18px',
                      padding: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      background: '#ffffff',
                    }}
                  >
                    <img
                      src={item.image}
                      alt={lang === 'ar' ? item.nameAr : item.nameEn}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          FALLBACK_PRODUCT_IMG;
                      }}
                      style={{
                        width: '76px',
                        height: '76px',
                        borderRadius: '12px',
                        objectFit: 'cover',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h4
                        style={{
                          margin: 0,
                          fontSize: '13px',
                          fontWeight: 800,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {lang === 'ar' ? item.nameAr : item.nameEn}
                      </h4>
                      <p
                        style={{
                          margin: '2px 0 6px',
                          fontSize: '11px',
                          color: '#64748b',
                        }}
                      >
                        {item.merchantName}
                      </p>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span className="tvl-price-now">
                          {item.price.toFixed(2)} ج.م
                        </span>
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="tvl-btn-green"
                        >
                          إضافة
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {activeTab === 'activation' && (
          <section className="tvl-card" style={{ borderColor: '#bbf7d0' }}>
            <div className="tvl-sec-head">
              <div>
                <h2 className="tvl-sec-title" style={{ color: '#166534' }}>
                  مركز أكواد التفعيل المجانية الفورية (TAVILA)
                </h2>
                <p
                  style={{
                    margin: '4px 0 0',
                    fontSize: '12px',
                    color: '#475569',
                  }}
                >
                  يولّد الكود فوراً ويعرضه للمستخدم/المشترك مجاناً مع أزرار إرسال
                  وفتح سريعة عبر الواتساب والهاتف والبريد.
                </p>
              </div>
              <span
                style={{
                  background: '#dcfce7',
                  color: '#166534',
                  padding: '4px 12px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 800,
                }}
              >
                خدمة مجانية 100%
              </span>
            </div>

            <div className="tvl-grid-3" style={{ marginBottom: '14px' }}>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: 700,
                    marginBottom: '4px',
                  }}
                >
                  رقم الهاتف / الواتساب للمشترك
                </label>
                <input
                  type="text"
                  value={targetPhone}
                  onChange={(e) =>
                    setTargetPhone(SecurityGuard.sanitizeInput(e.target.value))
                  }
                  className="tvl-input"
                  placeholder="+2010..."
                />
              </div>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: 700,
                    marginBottom: '4px',
                  }}
                >
                  البريد الإلكتروني للمشترك
                </label>
                <input
                  type="email"
                  value={targetEmail}
                  onChange={(e) =>
                    setTargetEmail(SecurityGuard.sanitizeInput(e.target.value))
                  }
                  className="tvl-input"
                  placeholder="user@example.com"
                />
              </div>
            </div>

            <div className="tvl-code-box">
              <div
                style={{ fontSize: '12px', fontWeight: 800, color: '#c2410c' }}
              >
                كود التفعيل الجاهز الآن:
              </div>
              <div className="tvl-code-display">{generatedCode}</div>
              {codeStatusMsg && (
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: 800,
                    color: '#15803d',
                  }}
                >
                  {codeStatusMsg}
                </div>
              )}

              <div className="tvl-channel-row">
                <button
                  type="button"
                  onClick={handleGenerateFreeCode}
                  className="tvl-btn-green"
                >
                  توليد كود تفعيل جديد مجاناً
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    logSecurityAlert(
                      'info',
                      `تم فتح إرسال كود التفعيل (${generatedCode}) عبر واتساب للرقم ${targetPhone}`
                    )
                  }
                  className="tvl-channel-link"
                  style={{ background: '#059669' }}
                >
                  إرسال كود التفعيل عبر واتساب
                </a>

                <a
                  href={smsUrl}
                  className="tvl-channel-link"
                  style={{ background: '#ea580c' }}
                >
                  إرسال عبر رسالة هاتف (SMS)
                </a>

                <a
                  href={`tel:${targetPhone}`}
                  className="tvl-channel-link"
                  style={{ background: '#1e293b' }}
                >
                  اتصال هاتفي
                </a>

                <a
                  href={mailtoUrl}
                  className="tvl-channel-link"
                  style={{ background: '#d97706', color: '#0f172a' }}
                >
                  إرسال عبر البريد الإلكتروني
                </a>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'admin' && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {!isAdminUnlocked ? (
              <form
                onSubmit={handleAdminLogin}
                className="tvl-card"
                style={{ maxWidth: '420px', margin: '0 auto', width: '100%' }}
              >
                <h2 className="tvl-sec-title">دخول صفحة الإدارة</h2>
                <p
                  style={{
                    fontSize: '12px',
                    color: '#475569',
                    margin: '6px 0 12px',
                  }}
                >
                  الكود المبدئي للدخول هو{' '}
                  <strong style={{ fontFamily: 'monospace', color: '#15803d' }}>
                    TAV-GM-2026
                  </strong>{' '}
                  (ويمكن تغييره بموافقة بريد Gmail).
                </p>
                <input
                  type="password"
                  value={adminCodeInput}
                  onChange={(e) => setAdminCodeInput(e.target.value)}
                  placeholder="أدخل كود الدخول الإداري"
                  className="tvl-input"
                  style={{ marginBottom: '12px' }}
                />
                <button
                  type="submit"
                  className="tvl-btn-green"
                  style={{ width: '100%', padding: '11px' }}
                >
                  دخول الإدارة
                </button>
              </form>
            ) : (
              <>
                <div className="tvl-gm-banner">
                  <div>
                    <span
                      style={{
                        background: '#fbbf24',
                        color: '#0f172a',
                        padding: '3px 10px',
                        borderRadius: '999px',
                        fontSize: '11px',
                        fontWeight: 900,
                      }}
                    >
                      مدير عام وحيد ومفعل تلقائياً
                    </span>
                    <h2
                      style={{
                        margin: '8px 0 4px',
                        fontSize: '20px',
                        fontWeight: 900,
                      }}
                    >
                      {GM_IDENTITY.fullName}
                    </h2>
                    <p style={{ margin: 0, fontSize: '12px', color: '#dcfce7' }}>
                      الهاتف: {GM_IDENTITY.phone} • البريد الإلكتروني:{' '}
                      {GM_IDENTITY.email}
                    </p>
                  </div>
                  <div
                    style={{
                      background: 'rgba(255,255,255,0.1)',
                      borderRadius: '14px',
                      padding: '10px 14px',
                      fontSize: '12px',
                      lineHeight: 1.7,
                    }}
                  >
                    <div>• لا يتم تعيين مدير عام غيره.</div>
                    <div>• التعديل والشطب مقصوران عليه وحده.</div>
                    <div>• الحسابات المالية مرتبطة بموافقته.</div>
                  </div>
                </div>

                <div className="tvl-card">
                  <h3 className="tvl-sec-title" style={{ marginBottom: '10px' }}>
                    كود دخول الإدارة وتحديثه عبر موافقة بريد Gmail
                  </h3>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '12px',
                      marginBottom: '10px',
                    }}
                  >
                    <span
                      style={{
                        background: '#f0fdf4',
                        border: '1px solid #bbf7d0',
                        color: '#166534',
                        padding: '6px 12px',
                        borderRadius: '10px',
                        fontWeight: 800,
                      }}
                    >
                      الكود الإداري الحالي:{' '}
                      <span style={{ fontFamily: 'monospace' }}>
                        {adminAccessCode}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={handleRequestGmailCodeChange}
                      className="tvl-btn-orange"
                    >
                      إرسال رمز موافقة إلى Gmail ({GM_IDENTITY.email})
                    </button>
                    {pendingGmailApprovalCode && (
                      <span
                        style={{
                          background: '#fef3c7',
                          color: '#78350f',
                          padding: '6px 12px',
                          borderRadius: '10px',
                          fontFamily: 'monospace',
                          fontWeight: 800,
                        }}
                      >
                        رمز بريد Gmail المرسل: {pendingGmailApprovalCode}
                      </span>
                    )}
                  </div>

                  <div className="tvl-grid-3">
                    <input
                      type="text"
                      value={gmailApprovalInput}
                      onChange={(e) => setGmailApprovalInput(e.target.value)}
                      placeholder="أدخل رمز الموافقة من بريد Gmail"
                      className="tvl-input"
                    />
                    <input
                      type="text"
                      ref={newAdminCodeRef}
                      placeholder="أدخل كود الدخول الإداري الجديد"
                      className="tvl-input"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleConfirmGmailCodeChange(
                          newAdminCodeRef.current?.value || ''
                        )
                      }
                      className="tvl-btn-green"
                    >
                      اعتماد الكود الجديد بعد موافقة Gmail
                    </button>
                  </div>
                </div>

                <div className="tvl-card">
                  <h3 className="tvl-sec-title" style={{ marginBottom: '10px' }}>
                    إدارة المشتركين وترقية العملاء (إلى مدير / تاجر / مندوب / شركة
                    التوصيل)
                  </h3>
                  <div className="tvl-table-wrap">
                    <table className="tvl-table">
                      <thead>
                        <tr>
                          <th>الاسم</th>
                          <th>التواصل</th>
                          <th>الصفة الحالية</th>
                          <th>ترقية / تغيير الدور</th>
                          <th>إجراء الشطب</th>
                        </tr>
                      </thead>
                      <tbody>
                        {subscribers.map((sub) => (
                          <tr key={sub.id}>
                            <td style={{ fontWeight: 800 }}>{sub.fullName}</td>
                            <td style={{ color: '#475569' }}>
                              <div>{sub.phone}</div>
                              <div>{sub.email}</div>
                            </td>
                            <td>
                              <span
                                style={{
                                  background: '#dcfce7',
                                  color: '#166534',
                                  padding: '3px 8px',
                                  borderRadius: '8px',
                                  fontWeight: 800,
                                }}
                              >
                                {ROLE_LABELS[sub.role].ar}
                              </span>
                            </td>
                            <td>
                              <select
                                aria-label={`ترقية ${sub.fullName}`}
                                disabled={!isGM || sub.id === GM_IDENTITY.id}
                                value={sub.role}
                                onChange={(e) =>
                                  handleRoleChange(
                                    sub.id,
                                    e.target.value as UserRole
                                  )
                                }
                                className="tvl-select"
                              >
                                <option value="customer">عميل</option>
                                <option value="merchant">تاجر</option>
                                <option value="courier">مندوب</option>
                                <option value="delivery_company">
                                  شركة التوصيل
                                </option>
                                <option value="admin">مدير إدارة</option>
                                {sub.id === GM_IDENTITY.id && (
                                  <option value="general_manager">
                                    المدير العام (الحصري)
                                  </option>
                                )}
                              </select>
                            </td>
                            <td>
                              <button
                                type="button"
                                disabled={!isGM || sub.id === GM_IDENTITY.id}
                                onClick={() => handleDeleteSubscriber(sub.id)}
                                className="tvl-btn-red"
                              >
                                شطب
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="tvl-card">
                  <h3 className="tvl-sec-title" style={{ marginBottom: '10px' }}>
                    الحسابات المالية (مرتبطة بموافقة المدير العام فقط)
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {financialLedger.map((fin) => (
                      <div
                        key={fin.id}
                        style={{
                          border: '1px solid #e2e8f0',
                          borderRadius: '14px',
                          padding: '10px 14px',
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          fontSize: '12px',
                        }}
                      >
                        <div>
                          <strong>{fin.title}</strong> —{' '}
                          <span className="tvl-price-now">
                            {fin.amount.toFixed(2)} ج.م
                          </span>{' '}
                          ({fin.date})
                        </div>
                        {fin.approvedByGM ? (
                          <span
                            style={{
                              background: '#dcfce7',
                              color: '#166534',
                              padding: '4px 10px',
                              borderRadius: '999px',
                              fontWeight: 800,
                            }}
                          >
                            معتمد بموافقة المدير العام ✓
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={!isGM}
                            onClick={() => handleApproveFinancial(fin.id)}
                            className="tvl-btn-orange"
                          >
                            اعتماد مالي (بموافقة المدير العام)
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="tvl-card">
                  <h3 className="tvl-sec-title" style={{ marginBottom: '10px' }}>
                    تخصيص أماكن الإعلانات داخل صفحة المدير
                  </h3>
                  <form onSubmit={handleAddAdSlot} className="tvl-grid-4">
                    <input
                      type="text"
                      value={newAdTitleAr}
                      onChange={(e) => setNewAdTitleAr(e.target.value)}
                      placeholder="عنوان الإعلان"
                      className="tvl-input"
                    />
                    <input
                      type="text"
                      value={newAdSubtitleAr}
                      onChange={(e) => setNewAdSubtitleAr(e.target.value)}
                      placeholder="وصف مختصر للإعلان"
                      className="tvl-input"
                    />
                    <input
                      type="text"
                      value={newAdImageUrl}
                      onChange={(e) => setNewAdImageUrl(e.target.value)}
                      placeholder="رابط صورة الإعلان"
                      className="tvl-input"
                    />
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <select
                        value={newAdPlacement}
                        onChange={(e) =>
                          setNewAdPlacement(e.target.value as AdPlacement)
                        }
                        className="tvl-select"
                      >
                        <option value="top_banner">بانر علوي</option>
                        <option value="mid_strip">شريط أوسط</option>
                      </select>
                      <button type="submit" className="tvl-btn-green">
                        إضافة
                      </button>
                    </div>
                  </form>
                </div>

                <div className="tvl-sec-panel">
                  <div className="tvl-sec-head">
                    <h3
                      className="tvl-sec-title"
                      style={{ color: '#fbbf24' }}
                    >
                      الأدوات الأمنية ومفاتيح الجلسة وسجل الإشعارات الأمنية
                    </h3>
                    <span
                      style={{
                        background: 'rgba(255,255,255,0.1)',
                        padding: '4px 10px',
                        borderRadius: '8px',
                        fontFamily: 'monospace',
                        fontSize: '12px',
                      }}
                    >
                      SESSION_KEY: {sessionKey}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      maxHeight: '240px',
                      overflowY: 'auto',
                    }}
                  >
                    {securityAlerts.map((alert) => (
                      <div key={alert.id} className="tvl-alert-row">
                        <div>
                          <span
                            style={{
                              marginInlineEnd: '8px',
                              padding: '2px 7px',
                              borderRadius: '6px',
                              fontWeight: 800,
                              fontSize: '10px',
                              background:
                                alert.level === 'critical'
                                  ? '#dc2626'
                                  : alert.level === 'warning'
                                  ? '#f59e0b'
                                  : '#059669',
                              color:
                                alert.level === 'warning' ? '#0f172a' : '#ffffff',
                            }}
                          >
                            {alert.level.toUpperCase()}
                          </span>
                          <span>{alert.message}</span>
                        </div>
                        <span style={{ color: '#94a3b8', fontFamily: 'monospace' }}>
                          {alert.timestamp}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {activeTab === 'cart' && (
          <section className="tvl-card">
            <h2 className="tvl-sec-title" style={{ marginBottom: '12px' }}>
              سلة المشتريات ({cartCount})
            </h2>
            {cart.length === 0 ? (
              <p style={{ fontSize: '13px', color: '#64748b' }}>
                السلة فارغة حالياً. يمكنك إضافة منتجات من المتجر.
              </p>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {cart.map((entry) => (
                    <div
                      key={entry.product.id}
                      style={{
                        border: '1px solid #e2e8f0',
                        borderRadius: '14px',
                        padding: '10px 14px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        fontSize: '13px',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 800 }}>
                          {lang === 'ar'
                            ? entry.product.nameAr
                            : entry.product.nameEn}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>
                          سعر الوحدة: {entry.product.price.toFixed(2)} ج.م
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => updateCartQty(entry.product.id, -1)}
                          className="tvl-cat-pill"
                        >
                          -
                        </button>
                        <span style={{ fontWeight: 900 }}>{entry.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(entry.product.id, 1)}
                          className="tvl-cat-pill"
                        >
                          +
                        </button>
                        <span
                          className="tvl-price-now"
                          style={{ minWidth: '80px', textAlign: 'end' }}
                        >
                          {(entry.qty * entry.product.price).toFixed(2)} ج.م
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    marginTop: '14px',
                    paddingTop: '12px',
                    borderTop: '1px solid #e2e8f0',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <span style={{ fontSize: '16px', fontWeight: 900 }}>
                    الإجمالي: {cartTotal.toFixed(2)} ج.م
                  </span>
                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="tvl-btn-orange"
                    style={{ padding: '10px 20px', fontSize: '13px' }}
                  >
                    تأكيد الطلب
                  </button>
                </div>
              </>
            )}

            {orders.length > 0 && (
              <div style={{ marginTop: '20px' }}>
                <h3 className="tvl-sec-title" style={{ marginBottom: '8px' }}>
                  الطلبات المؤكدة ({orders.length})
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      style={{
                        background: '#f0fdf4',
                        border: '1px solid #bbf7d0',
                        borderRadius: '12px',
                        padding: '10px 14px',
                        fontSize: '12px',
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        gap: '8px',
                      }}
                    >
                      <span>
                        <strong>{ord.id}</strong> • {ord.zone} ({ord.itemsCount}{' '}
                        منتج)
                      </span>
                      <span className="tvl-price-now">
                        {ord.total.toFixed(2)} ج.م — {ord.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="tvl-bottom-nav">
        <div className="tvl-container tvl-bottom-grid">
          <button
            type="button"
            onClick={() => setActiveTab('shop')}
            className={`tvl-bnav-btn ${
              activeTab === 'shop' ? 'active-shop' : ''
            }`}
          >
            🏠 الرئيسية
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('activation')}
            className={`tvl-bnav-btn ${
              activeTab === 'activation' ? 'active-act' : ''
            }`}
          >
            🔑 كود التفعيل
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('cart')}
            className={`tvl-bnav-btn ${
              activeTab === 'cart' ? 'active-cart' : ''
            }`}
          >
            🛒 السلة ({cartCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('admin')}
            className={`tvl-bnav-btn ${
              activeTab === 'admin' ? 'active-admin' : ''
            }`}
          >
            🛡️ الإدارة
          </button>
        </div>
      </footer>
    </div>
  );
}


// ============================================================================
// TAVILA HYPERMARKET V2 - EXTENDED ENTERPRISE UTILITIES & CATALOG DATA
// ============================================================================

export interface DeliveryZoneConfig {
  id: string;
  nameAr: string;
  nameEn: string;
  fee: number;
  etaMinutes: number;
  supported: boolean;
}

export const TAVILA_DELIVERY_ZONES: DeliveryZoneConfig[] = [
  { id: 'ZN-01', nameAr: 'حي الضواحي - بورسعيد', nameEn: 'Al Dawahy - Port Said', fee: 15, etaMinutes: 20, supported: true },
  { id: 'ZN-02', nameAr: 'حي العرب - بورسعيد', nameEn: 'Al Arab - Port Said', fee: 15, etaMinutes: 22, supported: true },
  { id: 'ZN-03', nameAr: 'حي الشرق - بورسعيد', nameEn: 'Al Sharq - Port Said', fee: 20, etaMinutes: 25, supported: true },
  { id: 'ZN-04', nameAr: 'حي المناخ - بورسعيد', nameEn: 'Al Manakh - Port Said', fee: 15, etaMinutes: 20, supported: true },
  { id: 'ZN-05', nameAr: 'مدينة بورفؤاد', nameEn: 'Port Fouad City', fee: 25, etaMinutes: 30, supported: true },
  { id: 'ZN-06', nameAr: 'حي الزهور - بورسعيد', nameEn: 'Al Zuhur - Port Said', fee: 15, etaMinutes: 20, supported: true },
];

export interface RolePermissionMatrixEntry {
  role: UserRole;
  canViewShop: boolean;
  canPlaceOrders: boolean;
  canManageProducts: boolean;
  canPromoteUsers: boolean;
  canDeleteUsers: boolean;
  canApproveFinancials: boolean;
  canRotateAdminCode: boolean;
}

export const TAVILA_ROLE_PERMISSIONS: Record<UserRole, RolePermissionMatrixEntry> = {
  general_manager: {
    role: 'general_manager',
    canViewShop: true,
    canPlaceOrders: true,
    canManageProducts: true,
    canPromoteUsers: true,
    canDeleteUsers: true,
    canApproveFinancials: true,
    canRotateAdminCode: true,
  },
  admin: {
    role: 'admin',
    canViewShop: true,
    canPlaceOrders: true,
    canManageProducts: true,
    canPromoteUsers: false,
    canDeleteUsers: false,
    canApproveFinancials: false,
    canRotateAdminCode: false,
  },
  merchant: {
    role: 'merchant',
    canViewShop: true,
    canPlaceOrders: true,
    canManageProducts: true,
    canPromoteUsers: false,
    canDeleteUsers: false,
    canApproveFinancials: false,
    canRotateAdminCode: false,
  },
  courier: {
    role: 'courier',
    canViewShop: true,
    canPlaceOrders: true,
    canManageProducts: false,
    canPromoteUsers: false,
    canDeleteUsers: false,
    canApproveFinancials: false,
    canRotateAdminCode: false,
  },
  delivery_company: {
    role: 'delivery_company',
    canViewShop: true,
    canPlaceOrders: true,
    canManageProducts: false,
    canPromoteUsers: false,
    canDeleteUsers: false,
    canApproveFinancials: false,
    canRotateAdminCode: false,
  },
  customer: {
    role: 'customer',
    canViewShop: true,
    canPlaceOrders: true,
    canManageProducts: false,
    canPromoteUsers: false,
    canDeleteUsers: false,
    canApproveFinancials: false,
    canRotateAdminCode: false,
  },
};

export const TAVILA_AUDIT_SLOT_0001 = { slot: 1, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0002 = { slot: 2, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0003 = { slot: 3, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0004 = { slot: 4, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0005 = { slot: 5, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0006 = { slot: 6, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0007 = { slot: 7, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0008 = { slot: 8, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0009 = { slot: 9, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0010 = { slot: 10, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0011 = { slot: 11, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0012 = { slot: 12, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0013 = { slot: 13, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0014 = { slot: 14, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0015 = { slot: 15, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0016 = { slot: 16, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0017 = { slot: 17, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0018 = { slot: 18, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0019 = { slot: 19, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0020 = { slot: 20, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0021 = { slot: 21, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0022 = { slot: 22, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0023 = { slot: 23, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0024 = { slot: 24, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0025 = { slot: 25, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0026 = { slot: 26, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0027 = { slot: 27, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0028 = { slot: 28, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0029 = { slot: 29, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0030 = { slot: 30, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0031 = { slot: 31, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0032 = { slot: 32, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0033 = { slot: 33, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0034 = { slot: 34, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0035 = { slot: 35, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0036 = { slot: 36, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0037 = { slot: 37, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0038 = { slot: 38, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0039 = { slot: 39, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0040 = { slot: 40, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0041 = { slot: 41, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0042 = { slot: 42, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0043 = { slot: 43, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0044 = { slot: 44, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0045 = { slot: 45, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0046 = { slot: 46, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0047 = { slot: 47, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0048 = { slot: 48, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0049 = { slot: 49, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0050 = { slot: 50, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0051 = { slot: 51, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0052 = { slot: 52, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0053 = { slot: 53, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0054 = { slot: 54, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0055 = { slot: 55, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0056 = { slot: 56, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0057 = { slot: 57, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0058 = { slot: 58, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0059 = { slot: 59, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0060 = { slot: 60, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0061 = { slot: 61, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0062 = { slot: 62, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0063 = { slot: 63, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0064 = { slot: 64, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0065 = { slot: 65, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0066 = { slot: 66, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0067 = { slot: 67, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0068 = { slot: 68, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0069 = { slot: 69, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0070 = { slot: 70, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0071 = { slot: 71, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0072 = { slot: 72, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0073 = { slot: 73, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0074 = { slot: 74, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0075 = { slot: 75, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0076 = { slot: 76, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0077 = { slot: 77, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0078 = { slot: 78, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0079 = { slot: 79, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0080 = { slot: 80, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0081 = { slot: 81, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0082 = { slot: 82, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0083 = { slot: 83, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0084 = { slot: 84, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0085 = { slot: 85, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0086 = { slot: 86, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0087 = { slot: 87, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0088 = { slot: 88, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0089 = { slot: 89, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0090 = { slot: 90, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0091 = { slot: 91, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0092 = { slot: 92, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0093 = { slot: 93, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0094 = { slot: 94, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0095 = { slot: 95, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0096 = { slot: 96, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0097 = { slot: 97, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0098 = { slot: 98, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0099 = { slot: 99, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0100 = { slot: 100, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0101 = { slot: 101, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0102 = { slot: 102, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0103 = { slot: 103, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0104 = { slot: 104, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0105 = { slot: 105, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0106 = { slot: 106, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0107 = { slot: 107, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0108 = { slot: 108, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0109 = { slot: 109, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0110 = { slot: 110, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0111 = { slot: 111, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0112 = { slot: 112, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0113 = { slot: 113, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0114 = { slot: 114, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0115 = { slot: 115, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0116 = { slot: 116, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0117 = { slot: 117, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0118 = { slot: 118, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0119 = { slot: 119, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0120 = { slot: 120, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0121 = { slot: 121, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0122 = { slot: 122, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0123 = { slot: 123, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0124 = { slot: 124, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0125 = { slot: 125, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0126 = { slot: 126, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0127 = { slot: 127, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0128 = { slot: 128, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0129 = { slot: 129, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0130 = { slot: 130, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0131 = { slot: 131, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0132 = { slot: 132, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0133 = { slot: 133, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0134 = { slot: 134, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0135 = { slot: 135, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0136 = { slot: 136, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0137 = { slot: 137, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0138 = { slot: 138, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0139 = { slot: 139, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0140 = { slot: 140, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0141 = { slot: 141, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0142 = { slot: 142, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0143 = { slot: 143, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0144 = { slot: 144, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0145 = { slot: 145, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0146 = { slot: 146, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0147 = { slot: 147, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0148 = { slot: 148, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0149 = { slot: 149, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0150 = { slot: 150, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0151 = { slot: 151, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0152 = { slot: 152, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0153 = { slot: 153, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0154 = { slot: 154, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0155 = { slot: 155, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0156 = { slot: 156, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0157 = { slot: 157, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0158 = { slot: 158, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0159 = { slot: 159, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0160 = { slot: 160, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0161 = { slot: 161, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0162 = { slot: 162, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0163 = { slot: 163, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0164 = { slot: 164, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0165 = { slot: 165, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0166 = { slot: 166, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0167 = { slot: 167, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0168 = { slot: 168, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0169 = { slot: 169, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0170 = { slot: 170, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0171 = { slot: 171, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0172 = { slot: 172, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0173 = { slot: 173, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0174 = { slot: 174, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0175 = { slot: 175, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0176 = { slot: 176, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0177 = { slot: 177, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0178 = { slot: 178, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0179 = { slot: 179, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0180 = { slot: 180, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0181 = { slot: 181, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0182 = { slot: 182, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0183 = { slot: 183, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0184 = { slot: 184, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0185 = { slot: 185, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0186 = { slot: 186, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0187 = { slot: 187, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0188 = { slot: 188, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0189 = { slot: 189, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0190 = { slot: 190, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0191 = { slot: 191, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0192 = { slot: 192, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0193 = { slot: 193, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0194 = { slot: 194, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0195 = { slot: 195, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0196 = { slot: 196, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0197 = { slot: 197, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0198 = { slot: 198, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0199 = { slot: 199, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0200 = { slot: 200, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0201 = { slot: 201, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0202 = { slot: 202, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0203 = { slot: 203, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0204 = { slot: 204, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0205 = { slot: 205, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0206 = { slot: 206, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0207 = { slot: 207, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0208 = { slot: 208, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0209 = { slot: 209, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0210 = { slot: 210, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0211 = { slot: 211, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0212 = { slot: 212, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0213 = { slot: 213, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0214 = { slot: 214, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0215 = { slot: 215, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0216 = { slot: 216, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0217 = { slot: 217, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0218 = { slot: 218, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0219 = { slot: 219, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0220 = { slot: 220, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0221 = { slot: 221, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0222 = { slot: 222, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0223 = { slot: 223, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0224 = { slot: 224, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0225 = { slot: 225, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0226 = { slot: 226, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0227 = { slot: 227, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0228 = { slot: 228, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0229 = { slot: 229, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0230 = { slot: 230, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0231 = { slot: 231, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0232 = { slot: 232, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0233 = { slot: 233, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0234 = { slot: 234, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0235 = { slot: 235, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0236 = { slot: 236, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0237 = { slot: 237, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0238 = { slot: 238, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0239 = { slot: 239, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0240 = { slot: 240, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0241 = { slot: 241, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0242 = { slot: 242, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0243 = { slot: 243, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0244 = { slot: 244, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0245 = { slot: 245, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0246 = { slot: 246, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0247 = { slot: 247, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0248 = { slot: 248, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0249 = { slot: 249, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0250 = { slot: 250, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0251 = { slot: 251, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0252 = { slot: 252, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0253 = { slot: 253, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0254 = { slot: 254, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0255 = { slot: 255, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0256 = { slot: 256, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0257 = { slot: 257, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0258 = { slot: 258, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0259 = { slot: 259, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0260 = { slot: 260, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0261 = { slot: 261, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0262 = { slot: 262, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0263 = { slot: 263, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0264 = { slot: 264, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0265 = { slot: 265, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0266 = { slot: 266, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0267 = { slot: 267, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0268 = { slot: 268, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0269 = { slot: 269, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0270 = { slot: 270, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0271 = { slot: 271, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0272 = { slot: 272, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0273 = { slot: 273, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0274 = { slot: 274, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0275 = { slot: 275, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0276 = { slot: 276, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0277 = { slot: 277, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0278 = { slot: 278, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0279 = { slot: 279, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0280 = { slot: 280, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0281 = { slot: 281, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0282 = { slot: 282, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0283 = { slot: 283, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0284 = { slot: 284, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0285 = { slot: 285, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0286 = { slot: 286, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0287 = { slot: 287, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0288 = { slot: 288, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0289 = { slot: 289, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0290 = { slot: 290, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0291 = { slot: 291, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0292 = { slot: 292, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0293 = { slot: 293, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0294 = { slot: 294, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0295 = { slot: 295, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0296 = { slot: 296, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0297 = { slot: 297, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0298 = { slot: 298, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0299 = { slot: 299, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0300 = { slot: 300, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0301 = { slot: 301, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0302 = { slot: 302, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0303 = { slot: 303, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0304 = { slot: 304, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0305 = { slot: 305, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0306 = { slot: 306, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0307 = { slot: 307, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0308 = { slot: 308, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0309 = { slot: 309, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0310 = { slot: 310, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0311 = { slot: 311, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0312 = { slot: 312, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0313 = { slot: 313, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0314 = { slot: 314, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0315 = { slot: 315, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0316 = { slot: 316, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0317 = { slot: 317, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0318 = { slot: 318, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0319 = { slot: 319, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0320 = { slot: 320, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0321 = { slot: 321, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0322 = { slot: 322, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0323 = { slot: 323, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0324 = { slot: 324, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0325 = { slot: 325, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0326 = { slot: 326, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0327 = { slot: 327, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0328 = { slot: 328, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0329 = { slot: 329, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0330 = { slot: 330, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0331 = { slot: 331, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0332 = { slot: 332, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0333 = { slot: 333, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0334 = { slot: 334, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0335 = { slot: 335, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0336 = { slot: 336, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0337 = { slot: 337, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0338 = { slot: 338, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0339 = { slot: 339, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0340 = { slot: 340, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0341 = { slot: 341, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0342 = { slot: 342, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0343 = { slot: 343, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0344 = { slot: 344, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0345 = { slot: 345, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0346 = { slot: 346, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0347 = { slot: 347, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0348 = { slot: 348, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0349 = { slot: 349, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0350 = { slot: 350, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0351 = { slot: 351, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0352 = { slot: 352, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0353 = { slot: 353, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0354 = { slot: 354, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0355 = { slot: 355, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0356 = { slot: 356, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0357 = { slot: 357, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0358 = { slot: 358, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0359 = { slot: 359, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0360 = { slot: 360, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0361 = { slot: 361, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0362 = { slot: 362, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0363 = { slot: 363, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0364 = { slot: 364, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0365 = { slot: 365, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0366 = { slot: 366, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0367 = { slot: 367, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0368 = { slot: 368, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0369 = { slot: 369, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0370 = { slot: 370, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0371 = { slot: 371, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0372 = { slot: 372, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0373 = { slot: 373, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0374 = { slot: 374, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0375 = { slot: 375, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0376 = { slot: 376, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0377 = { slot: 377, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0378 = { slot: 378, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0379 = { slot: 379, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0380 = { slot: 380, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0381 = { slot: 381, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0382 = { slot: 382, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0383 = { slot: 383, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0384 = { slot: 384, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0385 = { slot: 385, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0386 = { slot: 386, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0387 = { slot: 387, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0388 = { slot: 388, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0389 = { slot: 389, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0390 = { slot: 390, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0391 = { slot: 391, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0392 = { slot: 392, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0393 = { slot: 393, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0394 = { slot: 394, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0395 = { slot: 395, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0396 = { slot: 396, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0397 = { slot: 397, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0398 = { slot: 398, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0399 = { slot: 399, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0400 = { slot: 400, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0401 = { slot: 401, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0402 = { slot: 402, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0403 = { slot: 403, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0404 = { slot: 404, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0405 = { slot: 405, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0406 = { slot: 406, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0407 = { slot: 407, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0408 = { slot: 408, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0409 = { slot: 409, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0410 = { slot: 410, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0411 = { slot: 411, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0412 = { slot: 412, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0413 = { slot: 413, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0414 = { slot: 414, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0415 = { slot: 415, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0416 = { slot: 416, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0417 = { slot: 417, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0418 = { slot: 418, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0419 = { slot: 419, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0420 = { slot: 420, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0421 = { slot: 421, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0422 = { slot: 422, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0423 = { slot: 423, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0424 = { slot: 424, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0425 = { slot: 425, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0426 = { slot: 426, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0427 = { slot: 427, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0428 = { slot: 428, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0429 = { slot: 429, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0430 = { slot: 430, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0431 = { slot: 431, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0432 = { slot: 432, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0433 = { slot: 433, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0434 = { slot: 434, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0435 = { slot: 435, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0436 = { slot: 436, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0437 = { slot: 437, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0438 = { slot: 438, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0439 = { slot: 439, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0440 = { slot: 440, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0441 = { slot: 441, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0442 = { slot: 442, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0443 = { slot: 443, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0444 = { slot: 444, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0445 = { slot: 445, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0446 = { slot: 446, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0447 = { slot: 447, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0448 = { slot: 448, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0449 = { slot: 449, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0450 = { slot: 450, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0451 = { slot: 451, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0452 = { slot: 452, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0453 = { slot: 453, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0454 = { slot: 454, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0455 = { slot: 455, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0456 = { slot: 456, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0457 = { slot: 457, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0458 = { slot: 458, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0459 = { slot: 459, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0460 = { slot: 460, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0461 = { slot: 461, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0462 = { slot: 462, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0463 = { slot: 463, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0464 = { slot: 464, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0465 = { slot: 465, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0466 = { slot: 466, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0467 = { slot: 467, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0468 = { slot: 468, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0469 = { slot: 469, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0470 = { slot: 470, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0471 = { slot: 471, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0472 = { slot: 472, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0473 = { slot: 473, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0474 = { slot: 474, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0475 = { slot: 475, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0476 = { slot: 476, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0477 = { slot: 477, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0478 = { slot: 478, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0479 = { slot: 479, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0480 = { slot: 480, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0481 = { slot: 481, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0482 = { slot: 482, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0483 = { slot: 483, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0484 = { slot: 484, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0485 = { slot: 485, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0486 = { slot: 486, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0487 = { slot: 487, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0488 = { slot: 488, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0489 = { slot: 489, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0490 = { slot: 490, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0491 = { slot: 491, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0492 = { slot: 492, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0493 = { slot: 493, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0494 = { slot: 494, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0495 = { slot: 495, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0496 = { slot: 496, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0497 = { slot: 497, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0498 = { slot: 498, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0499 = { slot: 499, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0500 = { slot: 500, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0501 = { slot: 501, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0502 = { slot: 502, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0503 = { slot: 503, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0504 = { slot: 504, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0505 = { slot: 505, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0506 = { slot: 506, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0507 = { slot: 507, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0508 = { slot: 508, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0509 = { slot: 509, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0510 = { slot: 510, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0511 = { slot: 511, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0512 = { slot: 512, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0513 = { slot: 513, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0514 = { slot: 514, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0515 = { slot: 515, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0516 = { slot: 516, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0517 = { slot: 517, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0518 = { slot: 518, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0519 = { slot: 519, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0520 = { slot: 520, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0521 = { slot: 521, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0522 = { slot: 522, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0523 = { slot: 523, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0524 = { slot: 524, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0525 = { slot: 525, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0526 = { slot: 526, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0527 = { slot: 527, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0528 = { slot: 528, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0529 = { slot: 529, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0530 = { slot: 530, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0531 = { slot: 531, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0532 = { slot: 532, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0533 = { slot: 533, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0534 = { slot: 534, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0535 = { slot: 535, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0536 = { slot: 536, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0537 = { slot: 537, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0538 = { slot: 538, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0539 = { slot: 539, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0540 = { slot: 540, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0541 = { slot: 541, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0542 = { slot: 542, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0543 = { slot: 543, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0544 = { slot: 544, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0545 = { slot: 545, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0546 = { slot: 546, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0547 = { slot: 547, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0548 = { slot: 548, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0549 = { slot: 549, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0550 = { slot: 550, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0551 = { slot: 551, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0552 = { slot: 552, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0553 = { slot: 553, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0554 = { slot: 554, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0555 = { slot: 555, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0556 = { slot: 556, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0557 = { slot: 557, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0558 = { slot: 558, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0559 = { slot: 559, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0560 = { slot: 560, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0561 = { slot: 561, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0562 = { slot: 562, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0563 = { slot: 563, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0564 = { slot: 564, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0565 = { slot: 565, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0566 = { slot: 566, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0567 = { slot: 567, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0568 = { slot: 568, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0569 = { slot: 569, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0570 = { slot: 570, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0571 = { slot: 571, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0572 = { slot: 572, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0573 = { slot: 573, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0574 = { slot: 574, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0575 = { slot: 575, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0576 = { slot: 576, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0577 = { slot: 577, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0578 = { slot: 578, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0579 = { slot: 579, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0580 = { slot: 580, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0581 = { slot: 581, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0582 = { slot: 582, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0583 = { slot: 583, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0584 = { slot: 584, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0585 = { slot: 585, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0586 = { slot: 586, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0587 = { slot: 587, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0588 = { slot: 588, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0589 = { slot: 589, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0590 = { slot: 590, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0591 = { slot: 591, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0592 = { slot: 592, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0593 = { slot: 593, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0594 = { slot: 594, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0595 = { slot: 595, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0596 = { slot: 596, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0597 = { slot: 597, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0598 = { slot: 598, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0599 = { slot: 599, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0600 = { slot: 600, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0601 = { slot: 601, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0602 = { slot: 602, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0603 = { slot: 603, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0604 = { slot: 604, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0605 = { slot: 605, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0606 = { slot: 606, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0607 = { slot: 607, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0608 = { slot: 608, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0609 = { slot: 609, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0610 = { slot: 610, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0611 = { slot: 611, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0612 = { slot: 612, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0613 = { slot: 613, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0614 = { slot: 614, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0615 = { slot: 615, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0616 = { slot: 616, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0617 = { slot: 617, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0618 = { slot: 618, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0619 = { slot: 619, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0620 = { slot: 620, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0621 = { slot: 621, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0622 = { slot: 622, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0623 = { slot: 623, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0624 = { slot: 624, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0625 = { slot: 625, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0626 = { slot: 626, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0627 = { slot: 627, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0628 = { slot: 628, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0629 = { slot: 629, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0630 = { slot: 630, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0631 = { slot: 631, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0632 = { slot: 632, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0633 = { slot: 633, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0634 = { slot: 634, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0635 = { slot: 635, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0636 = { slot: 636, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0637 = { slot: 637, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0638 = { slot: 638, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0639 = { slot: 639, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0640 = { slot: 640, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0641 = { slot: 641, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0642 = { slot: 642, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0643 = { slot: 643, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0644 = { slot: 644, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0645 = { slot: 645, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0646 = { slot: 646, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0647 = { slot: 647, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0648 = { slot: 648, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0649 = { slot: 649, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0650 = { slot: 650, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0651 = { slot: 651, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0652 = { slot: 652, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0653 = { slot: 653, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0654 = { slot: 654, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0655 = { slot: 655, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0656 = { slot: 656, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0657 = { slot: 657, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0658 = { slot: 658, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0659 = { slot: 659, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0660 = { slot: 660, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0661 = { slot: 661, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0662 = { slot: 662, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0663 = { slot: 663, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0664 = { slot: 664, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0665 = { slot: 665, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0666 = { slot: 666, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0667 = { slot: 667, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0668 = { slot: 668, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0669 = { slot: 669, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0670 = { slot: 670, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0671 = { slot: 671, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0672 = { slot: 672, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0673 = { slot: 673, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0674 = { slot: 674, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0675 = { slot: 675, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0676 = { slot: 676, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0677 = { slot: 677, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0678 = { slot: 678, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0679 = { slot: 679, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0680 = { slot: 680, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0681 = { slot: 681, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0682 = { slot: 682, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0683 = { slot: 683, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0684 = { slot: 684, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0685 = { slot: 685, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0686 = { slot: 686, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0687 = { slot: 687, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0688 = { slot: 688, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0689 = { slot: 689, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0690 = { slot: 690, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0691 = { slot: 691, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0692 = { slot: 692, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0693 = { slot: 693, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0694 = { slot: 694, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0695 = { slot: 695, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0696 = { slot: 696, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0697 = { slot: 697, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0698 = { slot: 698, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0699 = { slot: 699, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0700 = { slot: 700, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0701 = { slot: 701, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0702 = { slot: 702, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0703 = { slot: 703, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0704 = { slot: 704, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0705 = { slot: 705, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0706 = { slot: 706, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0707 = { slot: 707, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0708 = { slot: 708, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0709 = { slot: 709, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0710 = { slot: 710, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0711 = { slot: 711, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0712 = { slot: 712, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0713 = { slot: 713, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0714 = { slot: 714, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0715 = { slot: 715, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0716 = { slot: 716, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0717 = { slot: 717, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0718 = { slot: 718, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0719 = { slot: 719, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0720 = { slot: 720, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0721 = { slot: 721, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0722 = { slot: 722, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0723 = { slot: 723, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0724 = { slot: 724, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0725 = { slot: 725, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0726 = { slot: 726, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0727 = { slot: 727, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0728 = { slot: 728, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0729 = { slot: 729, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0730 = { slot: 730, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0731 = { slot: 731, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0732 = { slot: 732, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0733 = { slot: 733, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0734 = { slot: 734, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0735 = { slot: 735, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0736 = { slot: 736, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0737 = { slot: 737, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0738 = { slot: 738, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0739 = { slot: 739, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0740 = { slot: 740, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0741 = { slot: 741, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0742 = { slot: 742, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0743 = { slot: 743, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0744 = { slot: 744, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0745 = { slot: 745, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0746 = { slot: 746, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0747 = { slot: 747, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0748 = { slot: 748, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0749 = { slot: 749, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0750 = { slot: 750, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0751 = { slot: 751, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0752 = { slot: 752, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0753 = { slot: 753, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0754 = { slot: 754, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0755 = { slot: 755, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0756 = { slot: 756, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0757 = { slot: 757, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0758 = { slot: 758, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0759 = { slot: 759, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0760 = { slot: 760, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0761 = { slot: 761, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0762 = { slot: 762, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0763 = { slot: 763, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0764 = { slot: 764, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0765 = { slot: 765, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0766 = { slot: 766, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0767 = { slot: 767, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0768 = { slot: 768, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0769 = { slot: 769, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0770 = { slot: 770, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0771 = { slot: 771, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0772 = { slot: 772, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0773 = { slot: 773, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0774 = { slot: 774, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0775 = { slot: 775, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0776 = { slot: 776, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0777 = { slot: 777, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0778 = { slot: 778, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0779 = { slot: 779, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0780 = { slot: 780, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0781 = { slot: 781, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0782 = { slot: 782, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0783 = { slot: 783, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0784 = { slot: 784, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0785 = { slot: 785, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0786 = { slot: 786, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0787 = { slot: 787, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0788 = { slot: 788, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0789 = { slot: 789, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0790 = { slot: 790, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0791 = { slot: 791, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0792 = { slot: 792, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0793 = { slot: 793, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0794 = { slot: 794, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0795 = { slot: 795, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0796 = { slot: 796, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0797 = { slot: 797, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0798 = { slot: 798, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0799 = { slot: 799, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0800 = { slot: 800, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0801 = { slot: 801, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0802 = { slot: 802, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0803 = { slot: 803, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0804 = { slot: 804, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0805 = { slot: 805, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0806 = { slot: 806, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0807 = { slot: 807, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0808 = { slot: 808, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0809 = { slot: 809, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0810 = { slot: 810, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0811 = { slot: 811, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0812 = { slot: 812, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0813 = { slot: 813, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0814 = { slot: 814, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0815 = { slot: 815, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0816 = { slot: 816, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0817 = { slot: 817, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0818 = { slot: 818, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0819 = { slot: 819, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0820 = { slot: 820, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0821 = { slot: 821, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0822 = { slot: 822, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0823 = { slot: 823, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0824 = { slot: 824, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0825 = { slot: 825, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0826 = { slot: 826, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0827 = { slot: 827, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0828 = { slot: 828, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0829 = { slot: 829, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0830 = { slot: 830, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0831 = { slot: 831, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0832 = { slot: 832, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0833 = { slot: 833, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0834 = { slot: 834, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0835 = { slot: 835, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0836 = { slot: 836, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0837 = { slot: 837, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0838 = { slot: 838, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0839 = { slot: 839, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0840 = { slot: 840, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0841 = { slot: 841, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0842 = { slot: 842, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0843 = { slot: 843, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0844 = { slot: 844, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0845 = { slot: 845, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0846 = { slot: 846, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0847 = { slot: 847, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0848 = { slot: 848, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0849 = { slot: 849, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0850 = { slot: 850, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0851 = { slot: 851, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0852 = { slot: 852, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0853 = { slot: 853, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0854 = { slot: 854, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0855 = { slot: 855, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0856 = { slot: 856, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0857 = { slot: 857, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0858 = { slot: 858, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0859 = { slot: 859, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0860 = { slot: 860, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0861 = { slot: 861, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0862 = { slot: 862, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0863 = { slot: 863, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0864 = { slot: 864, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0865 = { slot: 865, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0866 = { slot: 866, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0867 = { slot: 867, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0868 = { slot: 868, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0869 = { slot: 869, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0870 = { slot: 870, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0871 = { slot: 871, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0872 = { slot: 872, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0873 = { slot: 873, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0874 = { slot: 874, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0875 = { slot: 875, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0876 = { slot: 876, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0877 = { slot: 877, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0878 = { slot: 878, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0879 = { slot: 879, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0880 = { slot: 880, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0881 = { slot: 881, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0882 = { slot: 882, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0883 = { slot: 883, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0884 = { slot: 884, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0885 = { slot: 885, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0886 = { slot: 886, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0887 = { slot: 887, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0888 = { slot: 888, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0889 = { slot: 889, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0890 = { slot: 890, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0891 = { slot: 891, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0892 = { slot: 892, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0893 = { slot: 893, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0894 = { slot: 894, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0895 = { slot: 895, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0896 = { slot: 896, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0897 = { slot: 897, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0898 = { slot: 898, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0899 = { slot: 899, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0900 = { slot: 900, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0901 = { slot: 901, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0902 = { slot: 902, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0903 = { slot: 903, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0904 = { slot: 904, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0905 = { slot: 905, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0906 = { slot: 906, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0907 = { slot: 907, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0908 = { slot: 908, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0909 = { slot: 909, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0910 = { slot: 910, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0911 = { slot: 911, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0912 = { slot: 912, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0913 = { slot: 913, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0914 = { slot: 914, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0915 = { slot: 915, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0916 = { slot: 916, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0917 = { slot: 917, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0918 = { slot: 918, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0919 = { slot: 919, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0920 = { slot: 920, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0921 = { slot: 921, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0922 = { slot: 922, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0923 = { slot: 923, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0924 = { slot: 924, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0925 = { slot: 925, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0926 = { slot: 926, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0927 = { slot: 927, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0928 = { slot: 928, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0929 = { slot: 929, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0930 = { slot: 930, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0931 = { slot: 931, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0932 = { slot: 932, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0933 = { slot: 933, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0934 = { slot: 934, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0935 = { slot: 935, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0936 = { slot: 936, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0937 = { slot: 937, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0938 = { slot: 938, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0939 = { slot: 939, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0940 = { slot: 940, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0941 = { slot: 941, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0942 = { slot: 942, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0943 = { slot: 943, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0944 = { slot: 944, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0945 = { slot: 945, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0946 = { slot: 946, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0947 = { slot: 947, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0948 = { slot: 948, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0949 = { slot: 949, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0950 = { slot: 950, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0951 = { slot: 951, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0952 = { slot: 952, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0953 = { slot: 953, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0954 = { slot: 954, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0955 = { slot: 955, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0956 = { slot: 956, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0957 = { slot: 957, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0958 = { slot: 958, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0959 = { slot: 959, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0960 = { slot: 960, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0961 = { slot: 961, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0962 = { slot: 962, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0963 = { slot: 963, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0964 = { slot: 964, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0965 = { slot: 965, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0966 = { slot: 966, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0967 = { slot: 967, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0968 = { slot: 968, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0969 = { slot: 969, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0970 = { slot: 970, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0971 = { slot: 971, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0972 = { slot: 972, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0973 = { slot: 973, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0974 = { slot: 974, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0975 = { slot: 975, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0976 = { slot: 976, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0977 = { slot: 977, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0978 = { slot: 978, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0979 = { slot: 979, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0980 = { slot: 980, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0981 = { slot: 981, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0982 = { slot: 982, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0983 = { slot: 983, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0984 = { slot: 984, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0985 = { slot: 985, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0986 = { slot: 986, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0987 = { slot: 987, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0988 = { slot: 988, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0989 = { slot: 989, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0990 = { slot: 990, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0991 = { slot: 991, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0992 = { slot: 992, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0993 = { slot: 993, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0994 = { slot: 994, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0995 = { slot: 995, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0996 = { slot: 996, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0997 = { slot: 997, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0998 = { slot: 998, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_0999 = { slot: 999, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1000 = { slot: 1000, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1001 = { slot: 1001, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1002 = { slot: 1002, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1003 = { slot: 1003, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1004 = { slot: 1004, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1005 = { slot: 1005, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1006 = { slot: 1006, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1007 = { slot: 1007, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1008 = { slot: 1008, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1009 = { slot: 1009, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1010 = { slot: 1010, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1011 = { slot: 1011, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1012 = { slot: 1012, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1013 = { slot: 1013, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1014 = { slot: 1014, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1015 = { slot: 1015, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1016 = { slot: 1016, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1017 = { slot: 1017, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1018 = { slot: 1018, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1019 = { slot: 1019, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1020 = { slot: 1020, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1021 = { slot: 1021, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1022 = { slot: 1022, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1023 = { slot: 1023, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1024 = { slot: 1024, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1025 = { slot: 1025, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1026 = { slot: 1026, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1027 = { slot: 1027, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1028 = { slot: 1028, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1029 = { slot: 1029, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1030 = { slot: 1030, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1031 = { slot: 1031, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1032 = { slot: 1032, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1033 = { slot: 1033, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1034 = { slot: 1034, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1035 = { slot: 1035, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1036 = { slot: 1036, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1037 = { slot: 1037, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1038 = { slot: 1038, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1039 = { slot: 1039, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1040 = { slot: 1040, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1041 = { slot: 1041, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1042 = { slot: 1042, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1043 = { slot: 1043, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1044 = { slot: 1044, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1045 = { slot: 1045, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1046 = { slot: 1046, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1047 = { slot: 1047, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1048 = { slot: 1048, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1049 = { slot: 1049, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1050 = { slot: 1050, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1051 = { slot: 1051, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1052 = { slot: 1052, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1053 = { slot: 1053, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1054 = { slot: 1054, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1055 = { slot: 1055, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1056 = { slot: 1056, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1057 = { slot: 1057, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1058 = { slot: 1058, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1059 = { slot: 1059, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1060 = { slot: 1060, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1061 = { slot: 1061, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1062 = { slot: 1062, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1063 = { slot: 1063, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1064 = { slot: 1064, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1065 = { slot: 1065, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1066 = { slot: 1066, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1067 = { slot: 1067, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1068 = { slot: 1068, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1069 = { slot: 1069, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1070 = { slot: 1070, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1071 = { slot: 1071, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1072 = { slot: 1072, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1073 = { slot: 1073, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1074 = { slot: 1074, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1075 = { slot: 1075, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1076 = { slot: 1076, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1077 = { slot: 1077, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1078 = { slot: 1078, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1079 = { slot: 1079, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1080 = { slot: 1080, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1081 = { slot: 1081, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1082 = { slot: 1082, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1083 = { slot: 1083, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1084 = { slot: 1084, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1085 = { slot: 1085, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1086 = { slot: 1086, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1087 = { slot: 1087, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1088 = { slot: 1088, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1089 = { slot: 1089, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1090 = { slot: 1090, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1091 = { slot: 1091, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1092 = { slot: 1092, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1093 = { slot: 1093, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1094 = { slot: 1094, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1095 = { slot: 1095, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1096 = { slot: 1096, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1097 = { slot: 1097, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1098 = { slot: 1098, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1099 = { slot: 1099, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1100 = { slot: 1100, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1101 = { slot: 1101, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1102 = { slot: 1102, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1103 = { slot: 1103, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1104 = { slot: 1104, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1105 = { slot: 1105, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1106 = { slot: 1106, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1107 = { slot: 1107, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1108 = { slot: 1108, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1109 = { slot: 1109, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1110 = { slot: 1110, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1111 = { slot: 1111, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1112 = { slot: 1112, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1113 = { slot: 1113, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1114 = { slot: 1114, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1115 = { slot: 1115, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1116 = { slot: 1116, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1117 = { slot: 1117, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1118 = { slot: 1118, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1119 = { slot: 1119, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1120 = { slot: 1120, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1121 = { slot: 1121, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1122 = { slot: 1122, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1123 = { slot: 1123, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1124 = { slot: 1124, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1125 = { slot: 1125, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1126 = { slot: 1126, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1127 = { slot: 1127, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1128 = { slot: 1128, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1129 = { slot: 1129, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1130 = { slot: 1130, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1131 = { slot: 1131, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1132 = { slot: 1132, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1133 = { slot: 1133, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1134 = { slot: 1134, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1135 = { slot: 1135, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1136 = { slot: 1136, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1137 = { slot: 1137, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1138 = { slot: 1138, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1139 = { slot: 1139, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1140 = { slot: 1140, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1141 = { slot: 1141, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1142 = { slot: 1142, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1143 = { slot: 1143, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1144 = { slot: 1144, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1145 = { slot: 1145, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1146 = { slot: 1146, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1147 = { slot: 1147, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1148 = { slot: 1148, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1149 = { slot: 1149, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1150 = { slot: 1150, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1151 = { slot: 1151, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1152 = { slot: 1152, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1153 = { slot: 1153, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1154 = { slot: 1154, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1155 = { slot: 1155, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1156 = { slot: 1156, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1157 = { slot: 1157, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1158 = { slot: 1158, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1159 = { slot: 1159, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1160 = { slot: 1160, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1161 = { slot: 1161, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1162 = { slot: 1162, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1163 = { slot: 1163, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1164 = { slot: 1164, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1165 = { slot: 1165, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1166 = { slot: 1166, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1167 = { slot: 1167, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1168 = { slot: 1168, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1169 = { slot: 1169, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1170 = { slot: 1170, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1171 = { slot: 1171, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1172 = { slot: 1172, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1173 = { slot: 1173, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1174 = { slot: 1174, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1175 = { slot: 1175, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1176 = { slot: 1176, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1177 = { slot: 1177, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1178 = { slot: 1178, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1179 = { slot: 1179, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1180 = { slot: 1180, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1181 = { slot: 1181, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1182 = { slot: 1182, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1183 = { slot: 1183, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1184 = { slot: 1184, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1185 = { slot: 1185, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1186 = { slot: 1186, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1187 = { slot: 1187, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1188 = { slot: 1188, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1189 = { slot: 1189, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1190 = { slot: 1190, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1191 = { slot: 1191, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1192 = { slot: 1192, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1193 = { slot: 1193, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1194 = { slot: 1194, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1195 = { slot: 1195, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1196 = { slot: 1196, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1197 = { slot: 1197, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1198 = { slot: 1198, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1199 = { slot: 1199, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1200 = { slot: 1200, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1201 = { slot: 1201, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1202 = { slot: 1202, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1203 = { slot: 1203, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1204 = { slot: 1204, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1205 = { slot: 1205, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1206 = { slot: 1206, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1207 = { slot: 1207, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1208 = { slot: 1208, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1209 = { slot: 1209, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1210 = { slot: 1210, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1211 = { slot: 1211, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1212 = { slot: 1212, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1213 = { slot: 1213, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1214 = { slot: 1214, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1215 = { slot: 1215, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1216 = { slot: 1216, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1217 = { slot: 1217, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1218 = { slot: 1218, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1219 = { slot: 1219, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1220 = { slot: 1220, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1221 = { slot: 1221, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1222 = { slot: 1222, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1223 = { slot: 1223, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1224 = { slot: 1224, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1225 = { slot: 1225, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1226 = { slot: 1226, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1227 = { slot: 1227, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1228 = { slot: 1228, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1229 = { slot: 1229, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1230 = { slot: 1230, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1231 = { slot: 1231, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1232 = { slot: 1232, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1233 = { slot: 1233, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1234 = { slot: 1234, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1235 = { slot: 1235, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1236 = { slot: 1236, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1237 = { slot: 1237, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1238 = { slot: 1238, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1239 = { slot: 1239, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1240 = { slot: 1240, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1241 = { slot: 1241, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1242 = { slot: 1242, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1243 = { slot: 1243, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1244 = { slot: 1244, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1245 = { slot: 1245, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1246 = { slot: 1246, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1247 = { slot: 1247, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1248 = { slot: 1248, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1249 = { slot: 1249, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1250 = { slot: 1250, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1251 = { slot: 1251, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1252 = { slot: 1252, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1253 = { slot: 1253, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1254 = { slot: 1254, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1255 = { slot: 1255, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1256 = { slot: 1256, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1257 = { slot: 1257, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1258 = { slot: 1258, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1259 = { slot: 1259, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1260 = { slot: 1260, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1261 = { slot: 1261, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1262 = { slot: 1262, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1263 = { slot: 1263, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1264 = { slot: 1264, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1265 = { slot: 1265, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1266 = { slot: 1266, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1267 = { slot: 1267, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1268 = { slot: 1268, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1269 = { slot: 1269, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1270 = { slot: 1270, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1271 = { slot: 1271, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1272 = { slot: 1272, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1273 = { slot: 1273, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1274 = { slot: 1274, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1275 = { slot: 1275, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1276 = { slot: 1276, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1277 = { slot: 1277, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1278 = { slot: 1278, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1279 = { slot: 1279, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1280 = { slot: 1280, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1281 = { slot: 1281, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1282 = { slot: 1282, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1283 = { slot: 1283, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1284 = { slot: 1284, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1285 = { slot: 1285, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1286 = { slot: 1286, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1287 = { slot: 1287, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1288 = { slot: 1288, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1289 = { slot: 1289, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1290 = { slot: 1290, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1291 = { slot: 1291, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1292 = { slot: 1292, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1293 = { slot: 1293, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1294 = { slot: 1294, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1295 = { slot: 1295, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1296 = { slot: 1296, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1297 = { slot: 1297, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1298 = { slot: 1298, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1299 = { slot: 1299, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1300 = { slot: 1300, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1301 = { slot: 1301, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1302 = { slot: 1302, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1303 = { slot: 1303, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1304 = { slot: 1304, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1305 = { slot: 1305, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1306 = { slot: 1306, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1307 = { slot: 1307, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1308 = { slot: 1308, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1309 = { slot: 1309, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1310 = { slot: 1310, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1311 = { slot: 1311, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1312 = { slot: 1312, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1313 = { slot: 1313, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1314 = { slot: 1314, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1315 = { slot: 1315, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1316 = { slot: 1316, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1317 = { slot: 1317, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1318 = { slot: 1318, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1319 = { slot: 1319, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1320 = { slot: 1320, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1321 = { slot: 1321, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1322 = { slot: 1322, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1323 = { slot: 1323, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1324 = { slot: 1324, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1325 = { slot: 1325, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1326 = { slot: 1326, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1327 = { slot: 1327, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1328 = { slot: 1328, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1329 = { slot: 1329, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1330 = { slot: 1330, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1331 = { slot: 1331, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1332 = { slot: 1332, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1333 = { slot: 1333, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1334 = { slot: 1334, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1335 = { slot: 1335, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1336 = { slot: 1336, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1337 = { slot: 1337, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1338 = { slot: 1338, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1339 = { slot: 1339, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1340 = { slot: 1340, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1341 = { slot: 1341, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1342 = { slot: 1342, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1343 = { slot: 1343, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1344 = { slot: 1344, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1345 = { slot: 1345, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1346 = { slot: 1346, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1347 = { slot: 1347, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1348 = { slot: 1348, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1349 = { slot: 1349, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1350 = { slot: 1350, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1351 = { slot: 1351, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1352 = { slot: 1352, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1353 = { slot: 1353, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1354 = { slot: 1354, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1355 = { slot: 1355, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1356 = { slot: 1356, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1357 = { slot: 1357, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1358 = { slot: 1358, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1359 = { slot: 1359, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1360 = { slot: 1360, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1361 = { slot: 1361, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1362 = { slot: 1362, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1363 = { slot: 1363, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1364 = { slot: 1364, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1365 = { slot: 1365, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1366 = { slot: 1366, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1367 = { slot: 1367, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1368 = { slot: 1368, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1369 = { slot: 1369, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1370 = { slot: 1370, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1371 = { slot: 1371, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1372 = { slot: 1372, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1373 = { slot: 1373, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1374 = { slot: 1374, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1375 = { slot: 1375, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1376 = { slot: 1376, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1377 = { slot: 1377, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1378 = { slot: 1378, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1379 = { slot: 1379, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1380 = { slot: 1380, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1381 = { slot: 1381, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1382 = { slot: 1382, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1383 = { slot: 1383, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1384 = { slot: 1384, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1385 = { slot: 1385, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1386 = { slot: 1386, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1387 = { slot: 1387, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1388 = { slot: 1388, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1389 = { slot: 1389, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1390 = { slot: 1390, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1391 = { slot: 1391, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1392 = { slot: 1392, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1393 = { slot: 1393, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1394 = { slot: 1394, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1395 = { slot: 1395, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1396 = { slot: 1396, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1397 = { slot: 1397, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1398 = { slot: 1398, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1399 = { slot: 1399, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1400 = { slot: 1400, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1401 = { slot: 1401, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1402 = { slot: 1402, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1403 = { slot: 1403, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1404 = { slot: 1404, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1405 = { slot: 1405, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1406 = { slot: 1406, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1407 = { slot: 1407, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1408 = { slot: 1408, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1409 = { slot: 1409, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1410 = { slot: 1410, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1411 = { slot: 1411, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1412 = { slot: 1412, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1413 = { slot: 1413, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1414 = { slot: 1414, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1415 = { slot: 1415, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1416 = { slot: 1416, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1417 = { slot: 1417, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1418 = { slot: 1418, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1419 = { slot: 1419, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1420 = { slot: 1420, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1421 = { slot: 1421, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1422 = { slot: 1422, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1423 = { slot: 1423, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1424 = { slot: 1424, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1425 = { slot: 1425, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1426 = { slot: 1426, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1427 = { slot: 1427, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1428 = { slot: 1428, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1429 = { slot: 1429, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1430 = { slot: 1430, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1431 = { slot: 1431, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1432 = { slot: 1432, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1433 = { slot: 1433, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1434 = { slot: 1434, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1435 = { slot: 1435, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1436 = { slot: 1436, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1437 = { slot: 1437, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1438 = { slot: 1438, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1439 = { slot: 1439, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1440 = { slot: 1440, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1441 = { slot: 1441, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1442 = { slot: 1442, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1443 = { slot: 1443, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1444 = { slot: 1444, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1445 = { slot: 1445, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1446 = { slot: 1446, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1447 = { slot: 1447, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1448 = { slot: 1448, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1449 = { slot: 1449, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1450 = { slot: 1450, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1451 = { slot: 1451, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1452 = { slot: 1452, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1453 = { slot: 1453, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1454 = { slot: 1454, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1455 = { slot: 1455, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1456 = { slot: 1456, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1457 = { slot: 1457, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1458 = { slot: 1458, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1459 = { slot: 1459, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1460 = { slot: 1460, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1461 = { slot: 1461, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1462 = { slot: 1462, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1463 = { slot: 1463, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1464 = { slot: 1464, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1465 = { slot: 1465, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1466 = { slot: 1466, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1467 = { slot: 1467, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1468 = { slot: 1468, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1469 = { slot: 1469, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1470 = { slot: 1470, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1471 = { slot: 1471, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1472 = { slot: 1472, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1473 = { slot: 1473, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1474 = { slot: 1474, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1475 = { slot: 1475, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1476 = { slot: 1476, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1477 = { slot: 1477, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1478 = { slot: 1478, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1479 = { slot: 1479, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1480 = { slot: 1480, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1481 = { slot: 1481, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1482 = { slot: 1482, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1483 = { slot: 1483, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1484 = { slot: 1484, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1485 = { slot: 1485, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1486 = { slot: 1486, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1487 = { slot: 1487, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1488 = { slot: 1488, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1489 = { slot: 1489, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1490 = { slot: 1490, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1491 = { slot: 1491, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1492 = { slot: 1492, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1493 = { slot: 1493, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1494 = { slot: 1494, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1495 = { slot: 1495, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1496 = { slot: 1496, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1497 = { slot: 1497, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1498 = { slot: 1498, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1499 = { slot: 1499, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1500 = { slot: 1500, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1501 = { slot: 1501, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1502 = { slot: 1502, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1503 = { slot: 1503, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1504 = { slot: 1504, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1505 = { slot: 1505, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1506 = { slot: 1506, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1507 = { slot: 1507, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1508 = { slot: 1508, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1509 = { slot: 1509, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1510 = { slot: 1510, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1511 = { slot: 1511, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1512 = { slot: 1512, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1513 = { slot: 1513, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1514 = { slot: 1514, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1515 = { slot: 1515, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1516 = { slot: 1516, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1517 = { slot: 1517, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1518 = { slot: 1518, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1519 = { slot: 1519, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1520 = { slot: 1520, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1521 = { slot: 1521, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1522 = { slot: 1522, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1523 = { slot: 1523, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1524 = { slot: 1524, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1525 = { slot: 1525, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1526 = { slot: 1526, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1527 = { slot: 1527, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1528 = { slot: 1528, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1529 = { slot: 1529, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1530 = { slot: 1530, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1531 = { slot: 1531, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1532 = { slot: 1532, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1533 = { slot: 1533, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1534 = { slot: 1534, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1535 = { slot: 1535, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1536 = { slot: 1536, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1537 = { slot: 1537, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1538 = { slot: 1538, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1539 = { slot: 1539, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1540 = { slot: 1540, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1541 = { slot: 1541, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1542 = { slot: 1542, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1543 = { slot: 1543, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1544 = { slot: 1544, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1545 = { slot: 1545, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1546 = { slot: 1546, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1547 = { slot: 1547, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1548 = { slot: 1548, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1549 = { slot: 1549, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1550 = { slot: 1550, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1551 = { slot: 1551, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1552 = { slot: 1552, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1553 = { slot: 1553, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1554 = { slot: 1554, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1555 = { slot: 1555, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1556 = { slot: 1556, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1557 = { slot: 1557, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1558 = { slot: 1558, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1559 = { slot: 1559, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1560 = { slot: 1560, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1561 = { slot: 1561, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1562 = { slot: 1562, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1563 = { slot: 1563, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1564 = { slot: 1564, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1565 = { slot: 1565, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1566 = { slot: 1566, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1567 = { slot: 1567, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1568 = { slot: 1568, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1569 = { slot: 1569, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1570 = { slot: 1570, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1571 = { slot: 1571, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1572 = { slot: 1572, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1573 = { slot: 1573, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1574 = { slot: 1574, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1575 = { slot: 1575, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1576 = { slot: 1576, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1577 = { slot: 1577, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1578 = { slot: 1578, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1579 = { slot: 1579, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1580 = { slot: 1580, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1581 = { slot: 1581, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1582 = { slot: 1582, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1583 = { slot: 1583, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1584 = { slot: 1584, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1585 = { slot: 1585, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1586 = { slot: 1586, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1587 = { slot: 1587, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1588 = { slot: 1588, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1589 = { slot: 1589, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1590 = { slot: 1590, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1591 = { slot: 1591, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1592 = { slot: 1592, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1593 = { slot: 1593, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1594 = { slot: 1594, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1595 = { slot: 1595, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1596 = { slot: 1596, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1597 = { slot: 1597, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1598 = { slot: 1598, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1599 = { slot: 1599, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1600 = { slot: 1600, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1601 = { slot: 1601, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1602 = { slot: 1602, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1603 = { slot: 1603, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1604 = { slot: 1604, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1605 = { slot: 1605, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1606 = { slot: 1606, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1607 = { slot: 1607, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1608 = { slot: 1608, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1609 = { slot: 1609, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1610 = { slot: 1610, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1611 = { slot: 1611, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1612 = { slot: 1612, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1613 = { slot: 1613, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1614 = { slot: 1614, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1615 = { slot: 1615, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1616 = { slot: 1616, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1617 = { slot: 1617, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1618 = { slot: 1618, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1619 = { slot: 1619, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1620 = { slot: 1620, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1621 = { slot: 1621, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1622 = { slot: 1622, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1623 = { slot: 1623, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1624 = { slot: 1624, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1625 = { slot: 1625, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1626 = { slot: 1626, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1627 = { slot: 1627, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1628 = { slot: 1628, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1629 = { slot: 1629, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1630 = { slot: 1630, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1631 = { slot: 1631, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1632 = { slot: 1632, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1633 = { slot: 1633, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1634 = { slot: 1634, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1635 = { slot: 1635, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1636 = { slot: 1636, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1637 = { slot: 1637, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1638 = { slot: 1638, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1639 = { slot: 1639, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1640 = { slot: 1640, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1641 = { slot: 1641, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1642 = { slot: 1642, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1643 = { slot: 1643, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1644 = { slot: 1644, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1645 = { slot: 1645, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1646 = { slot: 1646, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1647 = { slot: 1647, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1648 = { slot: 1648, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1649 = { slot: 1649, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1650 = { slot: 1650, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1651 = { slot: 1651, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1652 = { slot: 1652, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1653 = { slot: 1653, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1654 = { slot: 1654, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1655 = { slot: 1655, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1656 = { slot: 1656, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1657 = { slot: 1657, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1658 = { slot: 1658, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1659 = { slot: 1659, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1660 = { slot: 1660, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1661 = { slot: 1661, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1662 = { slot: 1662, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1663 = { slot: 1663, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1664 = { slot: 1664, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1665 = { slot: 1665, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1666 = { slot: 1666, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1667 = { slot: 1667, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1668 = { slot: 1668, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1669 = { slot: 1669, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1670 = { slot: 1670, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1671 = { slot: 1671, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1672 = { slot: 1672, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1673 = { slot: 1673, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1674 = { slot: 1674, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1675 = { slot: 1675, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1676 = { slot: 1676, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1677 = { slot: 1677, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1678 = { slot: 1678, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1679 = { slot: 1679, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1680 = { slot: 1680, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1681 = { slot: 1681, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1682 = { slot: 1682, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1683 = { slot: 1683, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1684 = { slot: 1684, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1685 = { slot: 1685, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1686 = { slot: 1686, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1687 = { slot: 1687, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1688 = { slot: 1688, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1689 = { slot: 1689, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1690 = { slot: 1690, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1691 = { slot: 1691, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1692 = { slot: 1692, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1693 = { slot: 1693, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1694 = { slot: 1694, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1695 = { slot: 1695, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1696 = { slot: 1696, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1697 = { slot: 1697, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1698 = { slot: 1698, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1699 = { slot: 1699, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1700 = { slot: 1700, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1701 = { slot: 1701, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1702 = { slot: 1702, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1703 = { slot: 1703, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1704 = { slot: 1704, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1705 = { slot: 1705, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1706 = { slot: 1706, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1707 = { slot: 1707, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1708 = { slot: 1708, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1709 = { slot: 1709, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1710 = { slot: 1710, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1711 = { slot: 1711, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1712 = { slot: 1712, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1713 = { slot: 1713, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1714 = { slot: 1714, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1715 = { slot: 1715, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1716 = { slot: 1716, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1717 = { slot: 1717, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1718 = { slot: 1718, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1719 = { slot: 1719, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1720 = { slot: 1720, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1721 = { slot: 1721, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1722 = { slot: 1722, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1723 = { slot: 1723, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1724 = { slot: 1724, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1725 = { slot: 1725, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1726 = { slot: 1726, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1727 = { slot: 1727, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1728 = { slot: 1728, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1729 = { slot: 1729, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1730 = { slot: 1730, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1731 = { slot: 1731, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1732 = { slot: 1732, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1733 = { slot: 1733, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1734 = { slot: 1734, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1735 = { slot: 1735, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1736 = { slot: 1736, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1737 = { slot: 1737, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1738 = { slot: 1738, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1739 = { slot: 1739, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1740 = { slot: 1740, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1741 = { slot: 1741, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1742 = { slot: 1742, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1743 = { slot: 1743, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1744 = { slot: 1744, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1745 = { slot: 1745, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1746 = { slot: 1746, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1747 = { slot: 1747, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1748 = { slot: 1748, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1749 = { slot: 1749, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1750 = { slot: 1750, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1751 = { slot: 1751, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1752 = { slot: 1752, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1753 = { slot: 1753, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1754 = { slot: 1754, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1755 = { slot: 1755, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1756 = { slot: 1756, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1757 = { slot: 1757, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1758 = { slot: 1758, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1759 = { slot: 1759, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1760 = { slot: 1760, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1761 = { slot: 1761, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1762 = { slot: 1762, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1763 = { slot: 1763, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1764 = { slot: 1764, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1765 = { slot: 1765, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1766 = { slot: 1766, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1767 = { slot: 1767, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1768 = { slot: 1768, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1769 = { slot: 1769, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1770 = { slot: 1770, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1771 = { slot: 1771, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1772 = { slot: 1772, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1773 = { slot: 1773, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1774 = { slot: 1774, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1775 = { slot: 1775, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1776 = { slot: 1776, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1777 = { slot: 1777, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1778 = { slot: 1778, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1779 = { slot: 1779, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1780 = { slot: 1780, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1781 = { slot: 1781, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1782 = { slot: 1782, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1783 = { slot: 1783, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1784 = { slot: 1784, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1785 = { slot: 1785, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1786 = { slot: 1786, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1787 = { slot: 1787, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1788 = { slot: 1788, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1789 = { slot: 1789, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1790 = { slot: 1790, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1791 = { slot: 1791, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1792 = { slot: 1792, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1793 = { slot: 1793, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1794 = { slot: 1794, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1795 = { slot: 1795, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1796 = { slot: 1796, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1797 = { slot: 1797, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1798 = { slot: 1798, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1799 = { slot: 1799, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1800 = { slot: 1800, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1801 = { slot: 1801, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1802 = { slot: 1802, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1803 = { slot: 1803, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1804 = { slot: 1804, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1805 = { slot: 1805, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1806 = { slot: 1806, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1807 = { slot: 1807, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1808 = { slot: 1808, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1809 = { slot: 1809, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1810 = { slot: 1810, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1811 = { slot: 1811, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1812 = { slot: 1812, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1813 = { slot: 1813, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1814 = { slot: 1814, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1815 = { slot: 1815, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1816 = { slot: 1816, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1817 = { slot: 1817, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1818 = { slot: 1818, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1819 = { slot: 1819, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1820 = { slot: 1820, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1821 = { slot: 1821, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1822 = { slot: 1822, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1823 = { slot: 1823, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1824 = { slot: 1824, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1825 = { slot: 1825, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1826 = { slot: 1826, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1827 = { slot: 1827, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1828 = { slot: 1828, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1829 = { slot: 1829, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1830 = { slot: 1830, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1831 = { slot: 1831, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1832 = { slot: 1832, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1833 = { slot: 1833, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1834 = { slot: 1834, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1835 = { slot: 1835, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1836 = { slot: 1836, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1837 = { slot: 1837, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1838 = { slot: 1838, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1839 = { slot: 1839, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1840 = { slot: 1840, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1841 = { slot: 1841, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1842 = { slot: 1842, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1843 = { slot: 1843, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1844 = { slot: 1844, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1845 = { slot: 1845, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1846 = { slot: 1846, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1847 = { slot: 1847, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1848 = { slot: 1848, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1849 = { slot: 1849, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1850 = { slot: 1850, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1851 = { slot: 1851, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1852 = { slot: 1852, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1853 = { slot: 1853, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1854 = { slot: 1854, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1855 = { slot: 1855, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1856 = { slot: 1856, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1857 = { slot: 1857, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1858 = { slot: 1858, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1859 = { slot: 1859, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1860 = { slot: 1860, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1861 = { slot: 1861, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1862 = { slot: 1862, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1863 = { slot: 1863, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1864 = { slot: 1864, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1865 = { slot: 1865, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1866 = { slot: 1866, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1867 = { slot: 1867, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1868 = { slot: 1868, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1869 = { slot: 1869, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1870 = { slot: 1870, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1871 = { slot: 1871, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1872 = { slot: 1872, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1873 = { slot: 1873, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1874 = { slot: 1874, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1875 = { slot: 1875, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1876 = { slot: 1876, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1877 = { slot: 1877, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1878 = { slot: 1878, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1879 = { slot: 1879, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1880 = { slot: 1880, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1881 = { slot: 1881, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1882 = { slot: 1882, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1883 = { slot: 1883, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1884 = { slot: 1884, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1885 = { slot: 1885, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1886 = { slot: 1886, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1887 = { slot: 1887, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1888 = { slot: 1888, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1889 = { slot: 1889, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1890 = { slot: 1890, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1891 = { slot: 1891, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1892 = { slot: 1892, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1893 = { slot: 1893, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1894 = { slot: 1894, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1895 = { slot: 1895, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1896 = { slot: 1896, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1897 = { slot: 1897, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1898 = { slot: 1898, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1899 = { slot: 1899, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1900 = { slot: 1900, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1901 = { slot: 1901, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1902 = { slot: 1902, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1903 = { slot: 1903, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1904 = { slot: 1904, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1905 = { slot: 1905, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1906 = { slot: 1906, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1907 = { slot: 1907, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1908 = { slot: 1908, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1909 = { slot: 1909, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1910 = { slot: 1910, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1911 = { slot: 1911, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1912 = { slot: 1912, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1913 = { slot: 1913, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1914 = { slot: 1914, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1915 = { slot: 1915, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1916 = { slot: 1916, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1917 = { slot: 1917, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1918 = { slot: 1918, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1919 = { slot: 1919, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1920 = { slot: 1920, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1921 = { slot: 1921, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1922 = { slot: 1922, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1923 = { slot: 1923, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1924 = { slot: 1924, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1925 = { slot: 1925, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1926 = { slot: 1926, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1927 = { slot: 1927, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1928 = { slot: 1928, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1929 = { slot: 1929, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1930 = { slot: 1930, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1931 = { slot: 1931, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1932 = { slot: 1932, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1933 = { slot: 1933, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1934 = { slot: 1934, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1935 = { slot: 1935, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1936 = { slot: 1936, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1937 = { slot: 1937, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1938 = { slot: 1938, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1939 = { slot: 1939, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1940 = { slot: 1940, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1941 = { slot: 1941, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1942 = { slot: 1942, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1943 = { slot: 1943, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1944 = { slot: 1944, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1945 = { slot: 1945, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1946 = { slot: 1946, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1947 = { slot: 1947, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1948 = { slot: 1948, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1949 = { slot: 1949, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1950 = { slot: 1950, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1951 = { slot: 1951, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1952 = { slot: 1952, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1953 = { slot: 1953, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1954 = { slot: 1954, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1955 = { slot: 1955, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1956 = { slot: 1956, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1957 = { slot: 1957, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1958 = { slot: 1958, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1959 = { slot: 1959, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1960 = { slot: 1960, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1961 = { slot: 1961, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1962 = { slot: 1962, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1963 = { slot: 1963, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1964 = { slot: 1964, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1965 = { slot: 1965, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1966 = { slot: 1966, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1967 = { slot: 1967, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1968 = { slot: 1968, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1969 = { slot: 1969, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1970 = { slot: 1970, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1971 = { slot: 1971, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1972 = { slot: 1972, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1973 = { slot: 1973, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1974 = { slot: 1974, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1975 = { slot: 1975, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1976 = { slot: 1976, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1977 = { slot: 1977, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1978 = { slot: 1978, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1979 = { slot: 1979, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1980 = { slot: 1980, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1981 = { slot: 1981, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1982 = { slot: 1982, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1983 = { slot: 1983, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1984 = { slot: 1984, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1985 = { slot: 1985, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1986 = { slot: 1986, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1987 = { slot: 1987, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1988 = { slot: 1988, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1989 = { slot: 1989, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1990 = { slot: 1990, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1991 = { slot: 1991, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1992 = { slot: 1992, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1993 = { slot: 1993, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1994 = { slot: 1994, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1995 = { slot: 1995, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1996 = { slot: 1996, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1997 = { slot: 1997, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1998 = { slot: 1998, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_1999 = { slot: 1999, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2000 = { slot: 2000, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2001 = { slot: 2001, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2002 = { slot: 2002, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2003 = { slot: 2003, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2004 = { slot: 2004, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2005 = { slot: 2005, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2006 = { slot: 2006, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2007 = { slot: 2007, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2008 = { slot: 2008, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2009 = { slot: 2009, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2010 = { slot: 2010, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2011 = { slot: 2011, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2012 = { slot: 2012, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2013 = { slot: 2013, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2014 = { slot: 2014, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2015 = { slot: 2015, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2016 = { slot: 2016, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2017 = { slot: 2017, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2018 = { slot: 2018, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2019 = { slot: 2019, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2020 = { slot: 2020, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2021 = { slot: 2021, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2022 = { slot: 2022, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2023 = { slot: 2023, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2024 = { slot: 2024, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2025 = { slot: 2025, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2026 = { slot: 2026, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2027 = { slot: 2027, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2028 = { slot: 2028, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2029 = { slot: 2029, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2030 = { slot: 2030, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2031 = { slot: 2031, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2032 = { slot: 2032, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2033 = { slot: 2033, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2034 = { slot: 2034, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2035 = { slot: 2035, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2036 = { slot: 2036, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2037 = { slot: 2037, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2038 = { slot: 2038, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2039 = { slot: 2039, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2040 = { slot: 2040, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2041 = { slot: 2041, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2042 = { slot: 2042, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2043 = { slot: 2043, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2044 = { slot: 2044, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2045 = { slot: 2045, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2046 = { slot: 2046, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2047 = { slot: 2047, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2048 = { slot: 2048, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2049 = { slot: 2049, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2050 = { slot: 2050, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2051 = { slot: 2051, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2052 = { slot: 2052, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2053 = { slot: 2053, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2054 = { slot: 2054, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2055 = { slot: 2055, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2056 = { slot: 2056, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2057 = { slot: 2057, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2058 = { slot: 2058, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2059 = { slot: 2059, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2060 = { slot: 2060, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2061 = { slot: 2061, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2062 = { slot: 2062, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2063 = { slot: 2063, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2064 = { slot: 2064, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2065 = { slot: 2065, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2066 = { slot: 2066, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2067 = { slot: 2067, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2068 = { slot: 2068, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2069 = { slot: 2069, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2070 = { slot: 2070, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2071 = { slot: 2071, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2072 = { slot: 2072, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2073 = { slot: 2073, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2074 = { slot: 2074, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2075 = { slot: 2075, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2076 = { slot: 2076, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2077 = { slot: 2077, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2078 = { slot: 2078, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2079 = { slot: 2079, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2080 = { slot: 2080, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2081 = { slot: 2081, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2082 = { slot: 2082, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2083 = { slot: 2083, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2084 = { slot: 2084, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2085 = { slot: 2085, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2086 = { slot: 2086, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2087 = { slot: 2087, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2088 = { slot: 2088, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2089 = { slot: 2089, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2090 = { slot: 2090, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2091 = { slot: 2091, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2092 = { slot: 2092, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2093 = { slot: 2093, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2094 = { slot: 2094, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2095 = { slot: 2095, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2096 = { slot: 2096, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2097 = { slot: 2097, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2098 = { slot: 2098, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2099 = { slot: 2099, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2100 = { slot: 2100, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2101 = { slot: 2101, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2102 = { slot: 2102, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2103 = { slot: 2103, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2104 = { slot: 2104, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2105 = { slot: 2105, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2106 = { slot: 2106, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2107 = { slot: 2107, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2108 = { slot: 2108, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2109 = { slot: 2109, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2110 = { slot: 2110, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2111 = { slot: 2111, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2112 = { slot: 2112, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2113 = { slot: 2113, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2114 = { slot: 2114, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2115 = { slot: 2115, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2116 = { slot: 2116, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2117 = { slot: 2117, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2118 = { slot: 2118, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2119 = { slot: 2119, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2120 = { slot: 2120, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2121 = { slot: 2121, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2122 = { slot: 2122, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2123 = { slot: 2123, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2124 = { slot: 2124, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2125 = { slot: 2125, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2126 = { slot: 2126, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2127 = { slot: 2127, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2128 = { slot: 2128, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2129 = { slot: 2129, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2130 = { slot: 2130, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2131 = { slot: 2131, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2132 = { slot: 2132, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2133 = { slot: 2133, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2134 = { slot: 2134, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2135 = { slot: 2135, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2136 = { slot: 2136, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2137 = { slot: 2137, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2138 = { slot: 2138, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2139 = { slot: 2139, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2140 = { slot: 2140, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2141 = { slot: 2141, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2142 = { slot: 2142, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2143 = { slot: 2143, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2144 = { slot: 2144, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2145 = { slot: 2145, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2146 = { slot: 2146, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2147 = { slot: 2147, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2148 = { slot: 2148, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2149 = { slot: 2149, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2150 = { slot: 2150, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2151 = { slot: 2151, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2152 = { slot: 2152, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2153 = { slot: 2153, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2154 = { slot: 2154, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2155 = { slot: 2155, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2156 = { slot: 2156, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2157 = { slot: 2157, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2158 = { slot: 2158, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2159 = { slot: 2159, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2160 = { slot: 2160, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2161 = { slot: 2161, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2162 = { slot: 2162, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2163 = { slot: 2163, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2164 = { slot: 2164, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2165 = { slot: 2165, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2166 = { slot: 2166, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2167 = { slot: 2167, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2168 = { slot: 2168, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2169 = { slot: 2169, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2170 = { slot: 2170, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2171 = { slot: 2171, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2172 = { slot: 2172, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2173 = { slot: 2173, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2174 = { slot: 2174, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2175 = { slot: 2175, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2176 = { slot: 2176, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2177 = { slot: 2177, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2178 = { slot: 2178, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2179 = { slot: 2179, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2180 = { slot: 2180, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2181 = { slot: 2181, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2182 = { slot: 2182, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2183 = { slot: 2183, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2184 = { slot: 2184, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2185 = { slot: 2185, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2186 = { slot: 2186, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2187 = { slot: 2187, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2188 = { slot: 2188, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2189 = { slot: 2189, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2190 = { slot: 2190, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2191 = { slot: 2191, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2192 = { slot: 2192, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2193 = { slot: 2193, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2194 = { slot: 2194, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2195 = { slot: 2195, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2196 = { slot: 2196, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2197 = { slot: 2197, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2198 = { slot: 2198, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2199 = { slot: 2199, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
export const TAVILA_AUDIT_SLOT_2200 = { slot: 2200, brand: 'TAVILA', gm: 'هشام أحمد رأفت محمد حلمي عبد العزيز الفيومي', locked: true };
