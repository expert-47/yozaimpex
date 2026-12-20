"use client";

import { useState, type ChangeEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import Image from "next/image";
import { CatalogImageField, checkCatalogImage, IMAGE_ACCEPT } from "./CatalogImageField";
import { FieldError, FieldLabel } from "@/components/FormPrimitives";
import { SmartImage } from "@/components/MotionPrimitives";
import { useStore } from "@/context/StoreContext";
import {
  removeProduct,
  saveProduct,
  slugify,
  uploadMediaFile,
} from "@/lib/store-service";
import type { CategoryDoc, StoreProduct } from "@/types/store";

interface ProductFormValues {
  name: string;
  category: string;
  price: string;
  oldPrice: string;
  imageUrl: string;
  hoverImageUrl: string;
  tag: string;
  description: string;
  sizes: string[];
  galleryUrls: string[];
  stock: string;
  featured: boolean;
}

function getDefaults(categories: CategoryDoc[]): ProductFormValues {
  return {
    name: "",
    category: categories[0]?.name || "Football",
    price: "99",
    oldPrice: "",
    imageUrl: "",
    hoverImageUrl: "",
    tag: "",
    description: "",
    sizes: [],
    galleryUrls: [],
    stock: "25",
    featured: true,
  };
}

export function ProductsManager({
  products,
  categories,
  onRefresh,
}: {
  products: StoreProduct[];
  categories: CategoryDoc[];
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [editingImageIndex, setEditingImageIndex] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [imagePending, setImagePending] = useState(false);
  const [editorVersion, setEditorVersion] = useState(0);
  const [sizeOptions, setSizeOptions] = useState<string[]>([]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    defaultValues: getDefaults(categories),
  });

  const primary = useWatch({ control, name: "imageUrl" });
  const gallery = useWatch({ control, name: "galleryUrls" });
  const sizes = useWatch({ control, name: "sizes" });
  const availableSizes = [...new Set(["One size", "XS", "S", "M", "L", "XL", "XXL", "XXXL", ...Array.from({ length: 18 }, (_, i) => String(i + 3)), ...sizeOptions, ...sizes])];

  function resetEditor(values = getDefaults(categories)) {
    setImagePending(false);
    setEditorVersion((version) => version + 1);
    reset(values);
  }

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.currentTarget.files ?? []);
    e.currentTarget.value = "";
    if (!files.length) return;
    if (gallery.length + files.length > 12) { showToast("Add up to 12 additional photos."); return; }
    setUploading(true);
    try {
      for (const file of files) (await checkCatalogImage(file)).close();
      const uploaded = [...gallery];
      for (const file of files) {
        uploaded.push(await uploadMediaFile(file, "products"));
        setValue("galleryUrls", [...uploaded], { shouldDirty: true });
      }
      showToast(`${files.length} gallery ${files.length === 1 ? "image" : "images"} uploaded`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: ProductFormValues) => {
    if (uploading || imagePending) return;
    try {
      const priceNum = Number(values.price);
      const oldPriceNum = values.oldPrice.trim()
        ? Number(values.oldPrice)
        : undefined;
      const existing = products.find((p) => p.id === editingId);

      await saveProduct(
        {
          name: values.name.trim(),
          slug: slugify(values.name),
          category: values.category,
          price: Number.isFinite(priceNum) ? priceNum : 0,
          oldPrice:
            oldPriceNum && Number.isFinite(oldPriceNum)
              ? oldPriceNum
              : undefined,
          imageUrl: values.imageUrl.trim(),
          galleryUrls: values.galleryUrls,
          hoverImageUrl: values.hoverImageUrl.trim() || undefined,
          imageIndex: editingImageIndex,
          tag: values.tag || undefined,
          description: values.description.trim(),
          rating: existing?.rating ?? 4.9,
          reviewCount: existing?.reviewCount ?? 0,
          colors: existing?.colors ?? [
            { name: "Blue", hex: "#2D4BFF" },
            { name: "Black", hex: "#0E1116" },
            { name: "Volt", hex: "#D6FF3F" },
          ],
          sizes: values.sizes,
          stock: Number(values.stock) || 0,
          featured: values.featured,
        },
        editingId
      );

      await onRefresh();
      showToast(editingId ? "Product updated ✓" : "Product created ✓");
      setEditingId(undefined);
      setEditingImageIndex(0);
      resetEditor();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save product.");
    }
  };

  const handleEdit = (p: StoreProduct) => {
    if (uploading || isSubmitting || imagePending) return;
    setEditingId(p.id);
    setEditingImageIndex(p.imageIndex);
    setSizeOptions([...p.sizes]);
    resetEditor({
      name: p.name,
      category: p.category,
      price: String(p.price),
      oldPrice: p.oldPrice ? String(p.oldPrice) : "",
      imageUrl: p.imageUrl || "",
      hoverImageUrl: p.hoverImageUrl || "",
      tag: p.tag || "",
      description: p.description,
      sizes: [...p.sizes],
      galleryUrls: [...(p.galleryUrls ?? [])],
      stock: String(p.stock ?? 25),
      featured: p.featured ?? true,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (p: StoreProduct) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try {
      await removeProduct(p.id);
      await onRefresh();
      showToast("Product deleted");
      if (editingId === p.id) {
        setEditingId(undefined);
        resetEditor();
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <div className="admin-split">
      <form className="box adm-editor" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h2 className="d" style={{ fontSize: 32 }}>
            {editingId ? "Edit product" : "New product"}
          </h2>
          {editingId ? (
            <button
              type="button"
              className="ch"
              disabled={uploading || isSubmitting || imagePending}
              onClick={() => {
                setEditingId(undefined);
                resetEditor();
              }}
            >
              Cancel edit
            </button>
          ) : null}
        </div>

        <FieldLabel htmlFor="p-name" label="Product name" required />
        <input
          className={`fi ${errors.name ? "fi-err" : ""}`}
          id="p-name"
          type="text"
          {...register("name", { required: "Product name is required." })}
        />
        <FieldError message={errors.name?.message} />

        <div className="two-fields">
          <div>
            <FieldLabel htmlFor="p-cat" label="Category" required />
            <select
              className="fi"
              id="p-cat"
              {...register("category", { required: "Category is required." })}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel htmlFor="p-tag" label="Badge tag" />
            <select className="fi" id="p-tag" {...register("tag")}>
              <option value="">None</option>
              <option value="NEW">NEW</option>
              <option value="BEST SELLER">BEST SELLER</option>
              <option value="HOT">HOT</option>
            </select>
          </div>
        </div>

        <div className="two-fields">
          <div>
            <FieldLabel htmlFor="p-price" label="Price ($)" required />
            <input
              className={`fi ${errors.price ? "fi-err" : ""}`}
              id="p-price"
              type="number"
              min="1"
              {...register("price", {
                required: "Price is required.",
                min: { value: 1, message: "Price must be at least $1." },
              })}
            />
            <FieldError message={errors.price?.message} />
          </div>
          <div>
            <FieldLabel htmlFor="p-old" label="Compare-at price ($)" />
            <input
              className="fi"
              id="p-old"
              type="number"
              min="0"
              {...register("oldPrice")}
            />
          </div>
        </div>

        <div className="two-fields">
          <div>
            <span className="l" id="p-sizes-label">Sizes</span>
            <details className="adm-size-picker">
              <summary aria-labelledby="p-sizes-label p-sizes-summary" id="p-sizes-summary">{sizes.length ? sizes.join(", ") : "Select sizes"}</summary>
              <div className="adm-size-options" role="group" aria-labelledby="p-sizes-label">
                {availableSizes.map((size) => <label key={size}><input type="checkbox" checked={sizes.includes(size)} disabled={isSubmitting} onChange={(event) => setValue("sizes", event.target.checked ? [...sizes, size] : sizes.filter((value) => value !== size), { shouldDirty: true })} />{size}</label>)}
              </div>
            </details>
          </div>
          <div>
            <FieldLabel htmlFor="p-stock" label="Stock" required />
            <input
              className={`fi ${errors.stock ? "fi-err" : ""}`}
              id="p-stock"
              type="number"
              min="0"
              {...register("stock", {
                required: "Stock count is required.",
                min: { value: 0, message: "Stock cannot be negative." },
              })}
            />
            <FieldError message={errors.stock?.message} />
          </div>
        </div>

        <input type="hidden" {...register("imageUrl", { validate: (value) => Boolean(value.trim()) || "Add and apply a primary product image." })} />
        <CatalogImageField key={editorVersion} id="p-img" label="Primary product image" folder="products" value={primary} disabled={isSubmitting || uploading} onBusy={setImagePending} onChange={(url) => setValue("imageUrl", url, { shouldDirty: true, shouldValidate: true })} />
        <FieldError message={errors.imageUrl?.message} />
        <div className="adm-media-field">
          <FieldLabel htmlFor="p-gallery" label="Gallery images (optional)" />
          <p className="adm-hint">Select multiple photos for details and alternate angles. Up to 12 additional images.</p>
          <input id="p-gallery" type="file" accept={IMAGE_ACCEPT} multiple disabled={uploading || isSubmitting || imagePending} onChange={handleUpload} />
          {uploading && <p role="status">Uploading gallery images…</p>}
          {gallery.length > 0 && <ul className="adm-gallery-list">{gallery.map((url, index) => <li key={`${url}-${index}`}><div><Image src={url} alt={`Gallery photo ${index + 1}`} fill sizes="76px" unoptimized /></div><button type="button" className="ch" disabled={uploading || isSubmitting} aria-label={`Remove gallery photo ${index + 1}`} onClick={() => setValue("galleryUrls", gallery.filter((_, i) => i !== index), { shouldDirty: true })}>Remove</button></li>)}</ul>}
        </div>

        <FieldLabel htmlFor="p-desc" label="Description" required />
        <textarea
          className={`fi ${errors.description ? "fi-err" : ""}`}
          id="p-desc"
          {...register("description", {
            required: "Product description is required.",
          })}
        />
        <FieldError message={errors.description?.message} />

        <label
          className="l"
          style={{ display: "flex", gap: 8, alignItems: "center" }}
        >
          <input type="checkbox" {...register("featured")} />
          Featured on storefront
        </label>

        <button
          type="submit"
          className="btn"
          disabled={isSubmitting || uploading || imagePending}
          style={{ width: "100%", justifyContent: "center", marginTop: 20 }}
        >
          {isSubmitting
            ? "Saving..."
            : editingId
              ? "Update product"
              : "Create product"}
        </button>
      </form>

      <div style={{ display: "grid", gap: 12 }}>
        {products.map((p) => (
          <div
            key={p.id}
            className="box"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 14,
              padding: 16,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 12,
                  overflow: "hidden",
                  position: "relative",
                  background: "#2D4BFF",
                  flexShrink: 0,
                }}
              >
                <SmartImage
                  src={p.imageUrl}
                  imageIndexOrId={p.imageIndex}
                  alt={p.name}
                  width={200}
                />
              </div>
              <div>
                <b>{p.name}</b>
                <div className="mut" style={{ fontSize: 13 }}>
                  {p.category} · ${p.price} · Stock {p.stock ?? 25}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
              <button
                type="button"
                className="ch"
                disabled={uploading || isSubmitting || imagePending}
                onClick={() => handleEdit(p)}
              >
                Edit
              </button>
              <button
                type="button"
                className="ch"
                disabled={uploading || isSubmitting || imagePending}
                onClick={() => handleDelete(p)}
                style={{ color: "#991B1B", borderColor: "#FCA5A5" }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
