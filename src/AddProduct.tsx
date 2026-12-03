import React, { useState } from "react";
import {
  SimpleProductUpload,
  Category,
  NewProductPayload,
  UserRole,
} from "../components/SimpleProductUpload";

export const UploadProductPage: React.FC = () => {
  // غيّر هذه القيمة لاختبار الأدوار: "merchant" | "admin" | "gm"
  const currentRole: UserRole = "gm";

  const [categories, setCategories] = useState<Category[]>([
    { id: "1", name: "ديكور" },
    { id: "2", name: "مجمدات" },
  ]);

  const handleCreateCategory = async (categoryName: string): Promise<Category> => {
    const newCat = { id: String(Date.now()), name: categoryName };
    setCategories((prev) => [...prev, newCat]);
    return newCat;
  };

  const handleSubmitProduct = async (data: NewProductPayload) => {
    console.log("بيانات المنتج المرفوع:", data);
    // هنا تربط الـ API أو قاعدة البيانات لاحقاً عندما يكتمل الكود
  };

  return (
    <SimpleProductUpload
      role={currentRole}
      categories={categories}
      onCreateCategory={handleCreateCategory}
      onSubmitProduct={handleSubmitProduct}
    />
  );
};
