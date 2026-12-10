/**
 * كارت «بحث بدون نتائج» في لوحة المتجر: بيقرا السجل المحلي اللي بيتكتب من
 * صفحة المنتجات ومربع البحث (lib/searchMissLog.ts)، وبيطلع منه قائمة تتنسخ
 * وتتبعت عشان قاموس المرادفات يكبر من بحث العملاء الحقيقي.
 *
 * الأنماط هنا inline عن قصد: كلاسات Tailwind في اللوحة دي مش بتتولّد أصلًا
 * (ملف الإعداد بيفحص StaffGate و ControlCenter بس)، فالكارت لازم يقف على
 * رجليه لوحده.
 */
import { useState } from 'react';
import {
  clearSearchMisses,
  readSearchMisses,
  searchMissesAsText
} from '../lib/searchMissLog';

const CARD: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #f1e5dc',
  borderRadius: 16,
  padding: 14,
  display: 'flex',
  flexDirection: 'column',
  gap: 8
};

const BUTTON: React.CSSProperties = {
  padding: '6px 12px',
  borderRadius: 10,
  fontSize: 11.5,
  fontWeight: 900,
  cursor: 'pointer'
};

export default function SearchMissCard() {
  const [searchMisses, setSearchMisses] = useState(() => readSearchMisses());
  const [missNote, setMissNote] = useState('');

  return (
    <section style={CARD} aria-label="بحث بدون نتائج">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          flexWrap: 'wrap'
        }}
      >
        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: '#252525' }}>
          بحث بدون نتائج
        </h2>
        <span style={{ fontSize: 11, fontWeight: 800, color: '#777' }}>
          {searchMisses.length} كلمة
        </span>
      </div>

      <p
        style={{
          margin: 0,
          fontSize: 11,
          fontWeight: 700,
          lineHeight: 1.8,
          color: '#777'
        }}
      >
        كل كلمة كتبها عميل ومجابتش ولا منتج بتتسجل هنا، والقاموس اللي بيخلي
        البحث يفهم العربي والإنجليزي بيتوسّع منها. السجل على الجهاز ده بس
        (localStorage: tavila-search-misses-v1) لحد ما تبقى فيه قاعدة بيانات،
        يعني اللي بتشوفه هو بحث الجهاز اللي انت فاتح منه اللوحة.
      </p>

      {searchMisses.length === 0 ? (
        <p style={{ margin: 0, fontSize: 11.5, fontWeight: 800, color: '#777' }}>
          لسه مفيش كلمة جات من غير نتيجة.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {searchMisses.slice(0, 15).map((entry) => (
            <div
              key={entry.normalized}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                background: '#fffaf6',
                borderRadius: 10,
                padding: '6px 10px',
                fontSize: 11.5,
                fontWeight: 800,
                color: '#252525'
              }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {entry.query}
              </span>
              <span style={{ color: '#777', fontSize: 10.5, whiteSpace: 'nowrap' }}>
                {entry.count} مرة • {entry.where} • {entry.lastAt.slice(0, 10)}
              </span>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          style={{ ...BUTTON, border: 'none', background: '#14532d', color: '#fff' }}
          onClick={() => {
            setSearchMisses(readSearchMisses());
            setMissNote('اتحدّث');
          }}
        >
          تحديث
        </button>
        <button
          type="button"
          style={{ ...BUTTON, border: '1px solid #f1e5dc', background: '#fff', color: '#252525' }}
          onClick={() => {
            const text = searchMissesAsText();
            if (!text) {
              setMissNote('مفيش حاجة تنسخها');
              return;
            }
            if (navigator.clipboard?.writeText) {
              void navigator.clipboard.writeText(text).then(
                () => setMissNote('اتنسخت'),
                () => setMissNote('النسخ مش متاح، خدها من السجل')
              );
            } else {
              setMissNote('النسخ مش متاح، خدها من السجل');
            }
          }}
        >
          نسخ القائمة
        </button>
        <button
          type="button"
          style={{ ...BUTTON, border: '1px solid #f1e5dc', background: '#fff', color: '#777' }}
          onClick={() => {
            clearSearchMisses();
            setSearchMisses([]);
            setMissNote('اتمسح');
          }}
        >
          مسح السجل
        </button>
        {missNote && (
          <span style={{ fontSize: 10.5, fontWeight: 900, color: '#14532d' }}>
            {missNote}
          </span>
        )}
      </div>
    </section>
  );
}
