"use client";

import { useState, type ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { FieldError, FieldLabel } from "@/components/FormPrimitives";
import { useStore } from "@/context/StoreContext";
import {
  removeCategory,
  saveCategory,
  slugify,
  uploadMediaFile,
} from "@/lib/store-service";
import type { CategoryDoc } from "@/types/store";

interface CategoryFormValues {
  name: string;
  description: string;
  imageUrl: string;
  gradientIndex: number;
  order: string;
  active: boolean;
}

const EMPTY_CATEGORY: CategoryFormValues = {
  name: "",
  description: "",
  imageUrl: "",
  gradientIndex: 0,
  order: "1",
  active: true,
};

export function CategoriesManager({
  categories,
  onRefresh,
}: {
  categories: CategoryDoc[];
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    defaultValues: EMPTY_CATEGORY,
  });

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile(file, "categories");
      setValue("imageUrl", url, { shouldDirty: true });
      showToast("Category image uploaded ✓");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: CategoryFormValues) => {
    try {
      const gradIdx = Number(values.gradientIndex) || 0;
      await saveCategory(
        {
          name: values.name.trim(),
          slug: slugify(values.name),
          description: values.description.trim(),
          imageUrl: values.imageUrl.trim() || undefined,
          imageIndex: gradIdx,
          gradientIndex: gradIdx,
          order: Number(values.order) || categories.length + 1,
          active: values.active,
        },
        editingId
      );
      await onRefresh();
      showToast(editingId ? "Category updated ✓" : "Category created ✓");
      setEditingId(undefined);
      reset(EMPTY_CATEGORY);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not save category."
      );
    }
  };

  const handleDelete = async (cat: CategoryDoc) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await removeCategory(cat.id);
      await onRefresh();
      showToast("Category deleted");
      if (editingId === cat.id) {
        setEditingId(undefined);
        reset(EMPTY_CATEGORY);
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
            {editingId ? "Edit category" : "New category"}
          </h2>
          {editingId ? (
            <button
              type="button"
              className="ch"
              onClick={() => {
                setEditingId(undefined);
                reset(EMPTY_CATEGORY);
              }}
            >
              Cancel edit
            </button>
          ) : null}
        </div>

        <FieldLabel htmlFor="c-name" label="Category name" required />
        <input
          className={`fi ${errors.name ? "fi-err" : ""}`}
          id="c-name"
          type="text"
          {...register("name", { required: "Category name is required." })}
        />
        <FieldError message={errors.name?.message} />

        <FieldLabel htmlFor="c-desc" label="Description" />
        <textarea className="fi" id="c-desc" {...register("description")} />

        <div className="two-fields">
          <div>
            <FieldLabel htmlFor="c-order" label="Display order" required />
            <input
              className={`fi ${errors.order ? "fi-err" : ""}`}
              id="c-order"
              type="number"
              min="1"
              {...register("order", {
                required: "Display order is required.",
                min: { value: 1, message: "Order must be at least 1." },
              })}
            />
            <FieldError message={errors.order?.message} />
          </div>
          <div>
            <FieldLabel htmlFor="c-grad" label="Theme accent" />
            <select
              className="fi"
              id="c-grad"
              {...register("gradientIndex", { valueAsNumber: true })}
            >
              <option value={0}>Cobalt Blue</option>
              <option value={1}>Emerald Green</option>
              <option value={2}>Coral Flame</option>
              <option value={3}>Charcoal Ink</option>
              <option value={4}>Electric Violet</option>
            </select>
          </div>
        </div>

        <FieldLabel htmlFor="c-img" label="Banner image URL (optional)" />
        <input
          className="fi"
          id="c-img"
          type="url"
          placeholder="https://..."
          {...register("imageUrl")}
        />
        <input
          type="file"
          accept="image/*"
          disabled={uploading}
          onChange={handleUpload}
          style={{ marginTop: 8, fontSize: 13 }}
        />

        <label
          className="l"
          style={{ display: "flex", gap: 8, alignItems: "center" }}
        >
          <input type="checkbox" {...register("active")} />
          Visible in shop &amp; navigation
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
              ? "Update category"
              : "Create category"}
        </button>
      </form>

      <div style={{ display: "grid", gap: 12 }}>
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="box"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 14,
              padding: 16,
            }}
          >
            <div>
              <b>
                #{cat.order} · {cat.name}
              </b>
              <div className="mut" style={{ fontSize: 13 }}>
                /{cat.slug} · {cat.active ? "Active" : "Hidden"}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="ch"
                onClick={() => {
                  setEditingId(cat.id);
                  reset({
                    name: cat.name,
                    description: cat.description,
                    imageUrl: cat.imageUrl || "",
                    gradientIndex: cat.gradientIndex,
                    order: String(cat.order),
                    active: cat.active,
                  });
                }}
              >
                Edit
              </button>
              <button
                type="button"
                className="ch"
                onClick={() => handleDelete(cat)}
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
