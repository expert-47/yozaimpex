"use client";

import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  AdminStat,
  AdminStatGrid,
} from "@/components/admin/AdminToolbar";
import { CatalogImageField } from "./CatalogImageField";
import { CatalogDialog, ConfirmCatalogDelete } from "./CatalogDialog";
import { FieldError, FieldLabel } from "@/components/FormPrimitives";
import { useStore } from "@/context/StoreContext";
import {
  removeCategory,
  saveCategory,
  saveSubcategories,
  slugify,
} from "@/lib/store-service";
import {
  categorySubcategories,
  MAX_SUBCATEGORIES,
  MAX_SUBCATEGORY_LENGTH,
  normalizeSubcategories,
  subcategorySlug,
} from "@/lib/subcategories";
import type { CategoryDoc, StoreProduct } from "@/types/store";

interface CategoryFormValues {
  name: string;
  description: string;
  imageUrl: string;
  order: string;
  active: boolean;
}

const EMPTY_CATEGORY: CategoryFormValues = {
  name: "",
  description: "",
  imageUrl: "",
  order: "1",
  active: true,
};

export function CategoriesManager({
  categories,
  products = [],
  onRefresh,
}: {
  categories: CategoryDoc[];
  products?: StoreProduct[];
  onRefresh: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [editorOpen, setEditorOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CategoryDoc | null>(null);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [imagePending, setImagePending] = useState(false);
  const [editorVersion, setEditorVersion] = useState(0);
  // Subcategories are a plain, reorderable list of names — one text input per
  // row so an existing subcategory can be renamed in place.
  const [subcategories, setSubcategories] = useState<string[]>([]);
  const [subcategoryError, setSubcategoryError] = useState("");
  // Standalone subcategory manager (separate from the category editor).
  const [managedId, setManagedId] = useState("");
  const [managedDraft, setManagedDraft] = useState<{
    categoryId: string;
    names: string[];
  } | null>(null);
  const [managedSaving, setManagedSaving] = useState(false);
  const [managedError, setManagedError] = useState("");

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

  function resetEditor(
    values = EMPTY_CATEGORY,
    subcategoryList: string[] = []
  ) {
    setImagePending(false);
    setEditorVersion((version) => version + 1);
    setSubcategories(subcategoryList);
    setSubcategoryError("");
    reset(values);
  }

  function updateSubcategory(index: number, value: string) {
    setSubcategoryError("");
    setSubcategories((list) =>
      list.map((item, position) => (position === index ? value : item))
    );
  }

  function addSubcategory() {
    if (subcategories.length >= MAX_SUBCATEGORIES) {
      showToast(`Add up to ${MAX_SUBCATEGORIES} subcategories.`);
      return;
    }
    setSubcategoryError("");
    setSubcategories((list) => [...list, ""]);
  }

  function removeSubcategory(index: number) {
    setSubcategoryError("");
    setSubcategories((list) => list.filter((_, position) => position !== index));
  }

  const onSubmit = async (values: CategoryFormValues) => {
    if (imagePending) return;
    const cleanedSubcategories = normalizeSubcategories(subcategories);
    if (cleanedSubcategories.length === 0) {
      setSubcategoryError("Add at least one subcategory (for example Leather Jackets).");
      return;
    }
    const editing = categories.find((category) => category.id === editingId);
    // Theme accents are no longer chosen here: new categories cycle through the
    // existing panel accents so the home "shop by sport" tiles stay varied.
    const accentIndex =
      editing?.gradientIndex ?? (Number(values.order) - 1) % 5;
    try {
      await saveCategory(
        {
          name: values.name.trim(),
          slug: slugify(values.name),
          description: values.description.trim(),
          imageUrl: values.imageUrl.trim(),
          imageIndex: accentIndex,
          gradientIndex: accentIndex,
          order: Number(values.order),
          active: values.active,
          subcategories: cleanedSubcategories,
        },
        editingId
      );
      await onRefresh();
      setManagedDraft(null);
      showToast(editingId ? "Category updated ✓" : "Category created ✓");
      setEditorOpen(false);
      setEditingId(undefined);
      resetEditor();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not save category."
      );
    }
  };

  const activeCount = useMemo(
    () => categories.filter((c) => c.active).length,
    [categories]
  );

  const subcategoryCount = useMemo(
    () =>
      categories.reduce(
        (total, category) => total + categorySubcategories(category).length,
        0
      ),
    [categories]
  );

  const productCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      const slug = subcategorySlug(product.subcategory ?? "");
      if (!slug || !product.category) continue;
      const key = `${product.category}::${slug}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  // --- Standalone subcategory manager -------------------------------------
  // Subcategories belong to one main category, so the manager shows a
  // category picker and edits that category's list on its own — no need to
  // open the whole category editor just to add or rename a group.
  const managedCategory =
    categories.find((category) => category.id === managedId) ?? categories[0];
  const savedNames = managedCategory
    ? categorySubcategories(managedCategory)
    : [];
  const draftNames =
    managedDraft && managedCategory && managedDraft.categoryId === managedCategory.id
      ? managedDraft.names
      : null;
  const managedNames = draftNames ?? savedNames;
  const managedDirty =
    draftNames !== null &&
    JSON.stringify(normalizeSubcategories(draftNames)) !==
      JSON.stringify(normalizeSubcategories(savedNames));

  function editManagedNames(names: string[]) {
    if (!managedCategory) return;
    setManagedError("");
    setManagedDraft({ categoryId: managedCategory.id, names });
  }

  function selectManagedCategory(categoryId: string) {
    setManagedId(categoryId);
    setManagedDraft(null);
    setManagedError("");
  }

  async function saveManagedSubcategories() {
    if (!managedCategory || managedSaving) return;
    const names = normalizeSubcategories(managedNames);
    if (names.length === 0) {
      setManagedError("Add at least one subcategory to this category.");
      return;
    }
    setManagedSaving(true);
    setManagedError("");
    try {
      await saveSubcategories(managedCategory.id, names);
      await onRefresh();
      setManagedDraft(null);
      showToast(`Subcategories saved for ${managedCategory.name} ✓`);
    } catch (err) {
      setManagedError(
        err instanceof Error ? err.message : "Could not save subcategories."
      );
    } finally {
      setManagedSaving(false);
    }
  }

  return (
    <div className="adm-mail-manager">
      <AdminStatGrid label="Category summary">
        <AdminStat title="Active" value={activeCount} />
        <AdminStat title="Hidden" value={categories.length - activeCount} />
        <AdminStat title="Subcategories" value={subcategoryCount} />
        <AdminStat title="Total" value={categories.length} />
      </AdminStatGrid>
      <div className="adm-catalog-list">
      <div className="adm-catalog-toolbar">
        <div>
          <h2>Categories</h2>
          <p className="mut">
            Sport cards, navigation order, subcategories, and visibility on the
            shop.
          </p>
        </div>
        <button type="button" className="btn" style={{ border: 0 }} onClick={() => { setEditingId(undefined); resetEditor(); setEditorOpen(true); }}>Add category</button>
      </div>
      {editorOpen && <CatalogDialog title={editingId ? "Edit category" : "Add category"} busy={isSubmitting || imagePending} onDismiss={() => setEditorOpen(false)}>
      <form className="adm-editor adm-dialog-form" onSubmit={handleSubmit(onSubmit)} noValidate>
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

        <div className="adm-subcategories">
          <span className="l">
            Subcategories
            <span className="req-star" aria-hidden="true"> *</span>
          </span>
          <p className="mut" style={{ margin: "0 0 8px", fontSize: 13 }}>
            Required — add at least one group customers can browse, for example
            Jackets → Leather Jackets, Denim Jackets, Bomber Jackets, Winter
            Jackets. You can change these later in{" "}
            <a href="#manage-subcategories">Manage subcategories</a> below.
          </p>
          {subcategories.length > 0 ? (
            <ul className="adm-subcategory-list">
              {subcategories.map((name, index) => (
                <li key={index} className="adm-subcategory-row">
                  <input
                    className="fi"
                    type="text"
                    maxLength={MAX_SUBCATEGORY_LENGTH}
                    value={name}
                    aria-label={`Subcategory ${index + 1}`}
                    placeholder="e.g. Leather Jackets"
                    onChange={(event) =>
                      updateSubcategory(index, event.target.value)
                    }
                  />
                  <button
                    type="button"
                    className="ch"
                    onClick={() => removeSubcategory(index)}
                    style={{ color: "#991B1B", borderColor: "#FCA5A5" }}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mut" style={{ margin: "0 0 8px", fontSize: 13 }}>
              No subcategories yet — add at least one to save this category.
            </p>
          )}
          <button
            type="button"
            className="ch"
            onClick={addSubcategory}
            disabled={subcategories.length >= MAX_SUBCATEGORIES}
          >
            + Add subcategory
          </button>
          {subcategories.length > 0 ? (
            <p className="mut" style={{ margin: "8px 0 0", fontSize: 13 }}>
              {normalizeSubcategories(subcategories).length} of{" "}
              {MAX_SUBCATEGORIES} used · blank rows are ignored when saving.
            </p>
          ) : null}
          <FieldError message={subcategoryError} />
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
      </CatalogDialog>}

      <div className="adm-catalog-rows">
        {categories.map((cat) => {
          const names = categorySubcategories(cat);
          return (
          <div
            key={cat.id}
            className="adm-catalog-row"
          >
            <div>
              <b>
                #{cat.order} · {cat.name}
              </b>
              <div className="mut" style={{ fontSize: 13 }}>
                /{cat.slug} · {cat.active ? "Active" : "Hidden"} ·{" "}
                {names.length === 0
                  ? "No subcategories"
                  : `${names.length} subcategor${names.length === 1 ? "y" : "ies"}`}
              </div>
              {names.length > 0 ? (
                <ul className="adm-subcategory-tags">
                  {names.map((name) => {
                    const count =
                      productCounts.get(`${cat.name}::${subcategorySlug(name)}`) ?? 0;
                    return (
                      <li key={subcategorySlug(name)}>
                        {name}
                        <span className="mut">
                          {count === 0 ? " · no products" : ` · ${count}`}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="ch"
                disabled={isSubmitting || imagePending}
                onClick={() => {
                  setEditingId(cat.id);
                  setEditorOpen(true);
                  resetEditor(
                    {
                      name: cat.name,
                      description: cat.description,
                      imageUrl: cat.imageUrl || "",
                      order: String(cat.order),
                      active: cat.active,
                    },
                    categorySubcategories(cat)
                  );
                }}
              >
                Edit
              </button>
              <button
                type="button"
                className="ch"
                disabled={isSubmitting || imagePending}
                onClick={() => setDeleteTarget(cat)}
                style={{ color: "#991B1B", borderColor: "#FCA5A5" }}
              >
                Delete
              </button>
            </div>
          </div>
          );
        })}
        {categories.length === 0 && <p className="adm-empty-catalog">No categories yet. Add one to get started.</p>}
      </div>
      {deleteTarget && <ConfirmCatalogDelete kind="category" name={deleteTarget.name} onDismiss={() => setDeleteTarget(null)} onConfirm={async () => {
        await removeCategory(deleteTarget.id);
        showToast("Category deleted");
        void onRefresh().catch(() => showToast("Deleted. Refresh the list to see the change."));
      }} />}
      </div>

      <section
        className="adm-subcategory-manager"
        id="manage-subcategories"
        aria-labelledby="manage-subcategories-heading"
      >
        <div className="adm-catalog-toolbar">
          <div>
            <h2 id="manage-subcategories-heading">Manage subcategories</h2>
            <p className="mut">
              Pick a main category and edit its groups on their own — no need to
              open the category editor. Renaming a group moves its products to
              the new name automatically.
            </p>
          </div>
        </div>

        {managedCategory ? (
          <div className="adm-subcategory-manager-body">
            <label className="l" htmlFor="sc-cat">
              Main category
            </label>
            <select
              className="fi"
              id="sc-cat"
              value={managedCategory.id}
              onChange={(event) => selectManagedCategory(event.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            {managedNames.length > 0 ? (
              <ul className="adm-subcategory-list" style={{ marginTop: 12 }}>
                {managedNames.map((name, index) => {
                  const count =
                    productCounts.get(
                      `${managedCategory.name}::${subcategorySlug(name)}`
                    ) ?? 0;
                  return (
                    <li key={index} className="adm-subcategory-row">
                      <input
                        className="fi"
                        type="text"
                        maxLength={MAX_SUBCATEGORY_LENGTH}
                        value={name}
                        aria-label={`${managedCategory.name} subcategory ${index + 1}`}
                        placeholder="e.g. Leather Jackets"
                        onChange={(event) =>
                          editManagedNames(
                            managedNames.map((item, position) =>
                              position === index ? event.target.value : item
                            )
                          )
                        }
                      />
                      <span className="adm-subcategory-count mut">
                        {managedDirty ? "—" : `${count} product${count === 1 ? "" : "s"}`}
                      </span>
                      <button
                        type="button"
                        className="ch"
                        onClick={() =>
                          editManagedNames(
                            managedNames.filter((_, position) => position !== index)
                          )
                        }
                        style={{ color: "#991B1B", borderColor: "#FCA5A5" }}
                      >
                        Remove
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mut" style={{ margin: "12px 0 0", fontSize: 13 }}>
                This category has no subcategories yet. Add the first one below —
                products cannot be saved in this category until it has one.
              </p>
            )}

            <div className="adm-subcategory-manager-actions">
              <button
                type="button"
                className="ch"
                onClick={() => editManagedNames([...managedNames, ""])}
                disabled={managedNames.length >= MAX_SUBCATEGORIES || managedSaving}
              >
                + Add subcategory
              </button>
              <button
                type="button"
                className="btn"
                onClick={saveManagedSubcategories}
                disabled={!managedDirty || managedSaving}
                style={{ border: 0 }}
              >
                {managedSaving ? "Saving..." : "Save subcategories"}
              </button>
              {managedDirty ? (
                <button
                  type="button"
                  className="ch"
                  onClick={() => {
                    setManagedDraft(null);
                    setManagedError("");
                  }}
                  disabled={managedSaving}
                >
                  Discard changes
                </button>
              ) : null}
            </div>

            <FieldError message={managedError} />
            <p className="mut" style={{ margin: "8px 0 0", fontSize: 12 }}>
              Removing a group keeps its products on that label until you assign
              them to another group from the product editor.
            </p>
          </div>
        ) : (
          <p className="adm-empty-catalog">
            Add a category first, then manage its subcategories here.
          </p>
        )}
      </section>
    </div>
  );
}
