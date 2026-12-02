# TAVILA Home update package

This package adds a safe first layer for the new home page.

## Included
- `homeTranslations.ts`: Arabic/English home UI strings, RTL/LTR helpers, bilingual database name helper, price formatting.
- `homeData.ts`: fallback store/category/product data, including the frozen category.
- `homeServices.ts`: Supabase data readers with fallback handling.
- `cartSync.ts`: local cart helpers and authenticated cart synchronization.

## Important before integration
The existing repository already has a cart format and an existing checkout flow. Do not replace the current `tavila-cart` value with this package's `LocalCartItem[]` unless the existing cart shape has been confirmed. The current app uses its own product/cart model; adapt `readLocalCart` and `saveLocalCart` to that exact model before wiring them into `App.tsx`.

The existing Supabase client is imported from `src/lib/supabase.ts` and is intentionally not modified. Environment variable names remain unchanged.

## Supabase schema expectations
The service queries currently expect these columns:
- `stores`: `id`, `name`, `name_ar`, `name_en`, `distance_km`, `image_url`, `is_active`
- `categories`: `id`, `name`, `name_ar`, `name_en`, `image_url`, `slug`, `sort_order`, `is_active`
- `products`: `id`, `name`, `name_ar`, `name_en`, `price`, `image_url`, `category_id`, `status`, `featured`, `is_active`

These are best-effort read queries. If the existing schema differs, update the select/filter columns to match the actual schema; fallback data is used on query errors.

Storage images are treated as public objects in bucket `product-images`. If your existing bucket name differs, change only the bucket name in `imageUrl()`.

## Do not enable cart sync until
- The actual existing cart item structure is confirmed.
- `cart_items` exists with `user_id`, `product_id`, `quantity`.
- RLS permits each signed-in user to read/write only their own rows.
- Existing checkout and order creation are tested without real payment or money transfers.

## Files to add
Copy the four TypeScript files into `src/home/`.

This package is not yet integrated into `src/App.tsx`. Integration must preserve the existing routes, category/subcategory rendering, product details, and checkout.
