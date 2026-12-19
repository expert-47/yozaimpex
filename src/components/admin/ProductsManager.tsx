"use client";

import { useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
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
  sizes: string;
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
    sizes: "S, M, L, XL",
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

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    defaultValues: getDefaults(categories),
  });

  const handleUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    field: "imageUrl" | "hoverImageUrl"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile(file, "products");
      setValue(field, url, { shouldDirty: true });
      showToast("Image uploaded to Storage ✓");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: ProductFormValues) => {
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
          imageUrl: values.imageUrl.trim() || undefined,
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
          sizes: values.sizes
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          stock: Number(values.stock) || 0,
          featured: values.featured,
        },
        editingId
      );

      await onRefresh();
      showToast(editingId ? "Product updated ✓" : "Product created ✓");
      setEditingId(undefined);
      setEditingImageIndex(0);
      reset(getDefaults(categories));
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save product.");
    }
  };

  const handleEdit = (p: StoreProduct) => {
    setEditingId(p.id);
    setEditingImageIndex(p.imageIndex);
    reset({
      name: p.name,
      category: p.category,
      price: String(p.price),
      oldPrice: p.oldPrice ? String(p.oldPrice) : "",
      imageUrl: p.imageUrl || "",
      hoverImageUrl: p.hoverImageUrl || "",
      tag: p.tag || "",
      description: p.description,
      sizes: p.sizes.join(", "),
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
        reset(getDefaults(categories));
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <div className="admin-split">
      <form className="box" onSubmit={handleSubmit(onSubmit)} noValidate>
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
              onClick={() => {
                setEditingId(undefined);
                reset(getDefaults(categories));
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
            <FieldLabel htmlFor="p-sizes" label="Sizes (comma-separated)" />
            <input className="fi" id="p-sizes" type="text" {...register("sizes")} />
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

        <FieldLabel
          htmlFor="p-img"
          label="Primary image URL (or upload below)"
        />
        <input
          className="fi"
          id="p-img"
          type="url"
          placeholder="https://..."
          {...register("imageUrl")}
        />
        <input
          type="file"
          accept="image/*"
          disabled={uploading}
          onChange={(e) => handleUpload(e, "imageUrl")}
          style={{ marginTop: 8, fontSize: 13 }}
        />

        <FieldLabel htmlFor="p-hover" label="Hover image URL (optional)" />
        <input
          className="fi"
          id="p-hover"
          type="url"
          placeholder="https://..."
          {...register("hoverImageUrl")}
        />
        <input
          type="file"
          accept="image/*"
          disabled={uploading}
          onChange={(e) => handleUpload(e, "hoverImageUrl")}
          style={{ marginTop: 8, fontSize: 13 }}
        />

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
          disabled={isSubmitting || uploading}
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
                onClick={() => handleEdit(p)}
              >
                Edit
              </button>
              <button
                type="button"
                className="ch"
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
