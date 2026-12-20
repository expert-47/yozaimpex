"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { CatalogImageField } from "./CatalogImageField";
import { FieldError, FieldLabel } from "@/components/FormPrimitives";
import { useStore } from "@/context/StoreContext";
import {
  removeCategory,
  saveCategory,
  slugify,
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
  const [imagePending, setImagePending] = useState(false);
  const [editorVersion, setEditorVersion] = useState(0);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    defaultValues: EMPTY_CATEGORY,
  });

  const active = useWatch({ control, name: "active" });
  const image = useWatch({ control, name: "imageUrl" });

  function resetEditor(values = EMPTY_CATEGORY) {
    setImagePending(false);
    setEditorVersion((version) => version + 1);
    reset(values);
  }

  const onSubmit = async (values: CategoryFormValues) => {
    if (imagePending) return;
    try {
      const gradIdx = Number(values.gradientIndex) || 0;
      await saveCategory(
        {
          name: values.name.trim(),
          slug: slugify(values.name),
          description: values.description.trim(),
          imageUrl: values.imageUrl.trim(),
          imageIndex: gradIdx,
          gradientIndex: gradIdx,
          order: Number(values.order),
          active: values.active,
        },
        editingId
      );
      await onRefresh();
      showToast(editingId ? "Category updated ✓" : "Category created ✓");
      setEditingId(undefined);
      resetEditor();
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
            {editingId ? "Edit category" : "New category"}
          </h2>
          {editingId ? (
            <button
              type="button"
              className="ch"
              disabled={isSubmitting || imagePending}
              onClick={() => {
                setEditingId(undefined);
                resetEditor();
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
          {...register("name", { validate: (value) => Boolean(slugify(value)) || "Enter a category name with letters or numbers." })}
        />
        <FieldError message={errors.name?.message} />

        <FieldLabel htmlFor="c-desc" label="Description" required />
        <textarea className={`fi ${errors.description ? "fi-err" : ""}`} id="c-desc" {...register("description", { validate: (value) => Boolean(value.trim()) || "Description is required." })} />
        <FieldError message={errors.description?.message} />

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
                validate: (value) => (Number.isInteger(Number(value)) && Number(value) >= 1) || "Enter a whole number of at least 1.",
              })}
            />
            <FieldError message={errors.order?.message} />
          </div>
          <div>
            <FieldLabel htmlFor="c-grad" label="Theme accent" required />
            <select
              className="fi"
              id="c-grad"
              {...register("gradientIndex", { valueAsNumber: true, validate: (value) => ([0, 1, 2, 3, 4].includes(Number(value))) || "Select an accent." })}
            >
              <option value={0}>Cobalt Blue</option>
              <option value={1}>Emerald Green</option>
              <option value={2}>Coral Flame</option>
              <option value={3}>Charcoal Ink</option>
              <option value={4}>Electric Violet</option>
            </select>
            <FieldError message={errors.gradientIndex?.message} />
          </div>
        </div>

        <input type="hidden" {...register("imageUrl", { validate: (value) => Boolean(value.trim()) || "Add and apply a category image." })} />
        <CatalogImageField key={editorVersion} id="c-img" label="Category image" folder="categories" value={image} disabled={isSubmitting} onBusy={setImagePending} onChange={(url) => setValue("imageUrl", url, { shouldDirty: true, shouldValidate: true })} />
        <FieldError message={errors.imageUrl?.message} />

        <FieldLabel htmlFor="c-active" label="Visibility" required />
        <select className="fi" id="c-active" value={active ? "visible" : "hidden"} onChange={(event) => setValue("active", event.target.value === "visible", { shouldDirty: true })}>
          <option value="visible">Visible in shop and navigation</option>
          <option value="hidden">Hidden</option>
        </select>

        <button
          type="submit"
          className="btn"
          disabled={isSubmitting || imagePending}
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
                disabled={isSubmitting || imagePending}
                onClick={() => {
                  setEditingId(cat.id);
                  resetEditor({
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
                disabled={isSubmitting || imagePending}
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
