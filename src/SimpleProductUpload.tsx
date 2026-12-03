import React, { useState } from "react";

export type UserRole = "merchant" | "admin" | "gm";

export interface Category {
  id: string;
  name: string;
}

export interface NewProductPayload {
  name: string;
  price: number;
  stock: number;
  categoryId: string;
  description: string;
  imageFile: File | null;
  ownerRole: UserRole;
  status: "published" | "pending_review";
}

interface SimpleProductUploadProps {
  role: UserRole;
  categories: Category[];
  onCreateCategory?: (categoryName: string) => Promise<Category | null> | Category | null;
  onSubmitProduct: (data: NewProductPayload) => Promise<void> | void;
}

export const SimpleProductUpload: React.FC<SimpleProductUploadProps> = ({
  role,
  categories,
  onCreateCategory,
  onSubmitProduct,
}) => {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("1");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // إضافة قسم سريع للمدير العام أو الإدارة عند الحاجة
  const [quickCategoryName, setQuickCategoryName] = useState("");
  const [localCategories, setLocalCategories] = useState<Category[]>(categories);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const canAddCategoryQuickly = role === "gm" || role === "admin";

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setImageFile(file);
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleQuickAddCategory = async () => {
    const trimmed = quickCategoryName.trim();
    if (!trimmed || !canAddCategoryQuickly) return;

    if (onCreateCategory) {
      const created = await onCreateCategory(trimmed);
      if (created) {
        setLocalCategories((prev) => [...prev, created]);
        setCategoryId(created.id);
        setQuickCategoryName("");
        setMessage("تمت إضافة القسم واختياره بنجاح.");
        return;
      }
    }

    // حل مؤقت لحين اكتمال ربط الـ API
    const tempCat: Category = { id: `cat-${Date.now()}`, name: trimmed };
    setLocalCategories((prev) => [...prev, tempCat]);
    setCategoryId(tempCat.id);
    setQuickCategoryName("");
    setMessage("تمت إضافة القسم مؤقتاً لحين ربط قاعدة البيانات.");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!name.trim() || !price || Number(price) <= 0) {
      setMessage("يرجى إدخال اسم المنتج وسعر صحيح.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitProduct({
        name: name.trim(),
        price: Number(price),
        stock: Math.max(0, Number(stock) || 0),
        categoryId,
        description: description.trim(),
        imageFile,
        ownerRole: role,
        status: role === "merchant" ? "pending_review" : "published",
      });

      setName("");
      setPrice("");
      setStock("1");
      setDescription("");
      setImageFile(null);
      setPreviewUrl(null);
      setMessage(
        role === "merchant"
          ? "تم إرسال المنتج بنجاح وسيظهر بعد مراجعة الإدارة."
          : "تم رفع المنتج ونشره بنجاح."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const roleBadgeText: Record<UserRole, string> = {
    merchant: "وضع التاجر: إضافة منتج جديد",
    admin: "وضع الإدارة: إضافة واعتماد المنتجات",
    gm: "وضع المدير العام: صلاحيات كاملة",
  };

  return (
    <div dir="rtl" style={{ maxWidth: 640, margin: "24px auto", padding: 20, border: "1px solid #e5e7eb", borderRadius: 12, fontFamily: "inherit" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 20 }}>رفع منتج جديد</h2>
        <span style={{ fontSize: 12, padding: "4px 10px", borderRadius: 999, background: "#f3f4f6" }}>
          {roleBadgeText[role]}
        </span>
      </div>

      {message && (
        <div style={{ padding: 10, marginBottom: 14, borderRadius: 8, background: "#eef2ff", fontSize: 14 }}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>اسم المنتج *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثال: مبخرة كونكريت دائرية"
            required
            style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #d1d5db" }}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>السعر *</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
              required
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #d1d5db" }}
            />
          </div>

          <div>
            <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>الكمية المتاحة</label>
            <input
              type="number"
              min="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #d1d5db" }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>القسم</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #d1d5db", background: "#fff" }}
          >
            {localCategories.length === 0 ? (
              <option value="">لا توجد أقسام متاحة حالياً</option>
            ) : (
              localCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))
            )}
          </select>

          {canAddCategoryQuickly && (
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <input
                type="text"
                value={quickCategoryName}
                onChange={(e) => setQuickCategoryName(e.target.value)}
                placeholder="إضافة قسم سريع جديد..."
                style={{ flex: 1, padding: 8, borderRadius: 8, border: "1px solid #d1d5db" }}
              />
              <button
                type="button"
                onClick={handleQuickAddCategory}
                style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #111827", background: "#111827", color: "#fff", cursor: "pointer" }}
              >
                + قسم
              </button>
            </div>
          )}
        </div>

        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>وصف مختصر</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="تفاصيل سريعة عن المنتج..."
            style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #d1d5db" }}
          />
        </div>

        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>صورة المنتج</label>
          <input type="file" accept="image/*" onChange={handleImageChange} />
          {previewUrl && (
            <div style={{ marginTop: 10 }}>
              <img
                src={previewUrl}
                alt="معاينة المنتج"
                style={{ width: 120, height: 120, objectFit: "cover", borderRadius: 8, border: "1px solid #e5e7eb" }}
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          style={{
            padding: "12px 16px",
            borderRadius: 8,
            border: "none",
            background: "#111827",
            color: "#fff",
            fontWeight: 600,
            cursor: submitting ? "not-allowed" : "pointer",
          }}
        >
          {submitting ? "جاري الحفظ..." : "حفظ المنتج"}
        </button>
      </form>
    </div>
  );
};
