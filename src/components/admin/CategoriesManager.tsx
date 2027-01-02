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
  normalizeSubcategoryName,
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

/** Format a number as a two-digit card index (01, 02, …). */
function cardIndex(position: number): string {
  return String(position + 1).padStart(2, "0");
}

function subcategoryLabel(count: number): string {
  return `${count} subcategor${count === 1 ? "y" : "ies"}`;
}

function productLabel(count: number): string {
  return `${count} product${count === 1 ? "" : "s"}`;
}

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
  // --- Category editor (dialog) -------------------------------------------
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = useState<CategoryDoc | null>(null);
  const [imagePending, setImagePending] = useState(false);
  const [editorVersion, setEditorVersion] = useState(0);
  const [formSubcategories, setFormSubcategories] = useState<string[]>([]);
  const [formNewSubcategory, setFormNewSubcategory] = useState("");
  const [subcategoryError, setSubcategoryError] = useState("");

  // --- Group (subcategory) panel ------------------------------------------
  // One draft per category, so switching categories never loses typing.
  const [selectedId, setSelectedId] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string[]>>({});
  const [newGroupName, setNewGroupName] = useState("");
  const [panelError, setPanelError] = useState("");
  const [savingGroups, setSavingGroups] = useState(false);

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

  const selected = categories.find((cat) => cat.id === selectedId) ?? categories[0];
  const savedSubcategories = categorySubcategories(selected);
  const draft = selected ? drafts[selected.id] : undefined;
  const subcategories = draft ?? savedSubcategories;
  const subcategoriesDirty =
    draft !== undefined &&
    JSON.stringify(normalizeSubcategories(draft)) !==
      JSON.stringify(normalizeSubcategories(savedSubcategories));

  const activeCount = useMemo(
    () => categories.filter((cat) => cat.active).length,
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

  const productsPerCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  const productsWithoutSubcategory = useMemo(
    () =>
      products.filter(
        (product) => !normalizeSubcategoryName(product.subcategory ?? "")
      ).length,
    [products]
  );

  /** Drop the unsaved subcategory edits for one category. */
  function clearDraft(categoryId: string) {
    setDrafts((current) => {
      if (!(categoryId in current)) return current;
      const next = { ...current };
      delete next[categoryId];
      return next;
    });
  }

  function countInSubcategory(category: CategoryDoc | undefined, name: string): number {
    if (!category) return 0;
    return productCounts.get(`${category.name}::${subcategorySlug(name)}`) ?? 0;
  }

  // --- Category editor handlers -------------------------------------------
  function resetEditor(
    values = EMPTY_CATEGORY,
    subcategoryList: string[] = []
  ) {
    setImagePending(false);
    setEditorVersion((version) => version + 1);
    setFormSubcategories(subcategoryList);
    setFormNewSubcategory("");
    setSubcategoryError("");
    reset(values);
  }

  function addFormSubcategory() {
    const name = normalizeSubcategoryName(formNewSubcategory);
    if (!name) {
      setSubcategoryError("Type a subcategory name first, for example Leather Jackets.");
      return;
    }
    if (formSubcategories.length >= MAX_SUBCATEGORIES) {
      setSubcategoryError(`That is the maximum of ${MAX_SUBCATEGORIES} subcategories.`);
      return;
    }
    if (
      formSubcategories.some(
        (item) => subcategorySlug(item) === subcategorySlug(name)
      )
    ) {
      setSubcategoryError(`“${name}” is already in this list.`);
      return;
    }
    setSubcategoryError("");
    setFormSubcategories((list) => [...list, name]);
    setFormNewSubcategory("");
  }

  function renameFormSubcategory(index: number, value: string) {
    setSubcategoryError("");
    setFormSubcategories((list) =>
      list.map((item, position) => (position === index ? value : item))
    );
  }

  function removeFormSubcategory(index: number) {
    setSubcategoryError("");
    setFormSubcategories((list) =>
      list.filter((_, position) => position !== index)
    );
  }

  function openCreate() {
    setEditingId(undefined);
    resetEditor();
    setEditorOpen(true);
  }

  function openEdit(category: CategoryDoc) {
    setEditingId(category.id);
    resetEditor(
      {
        name: category.name,
        description: category.description,
        imageUrl: category.imageUrl || "",
        order: String(category.order),
        active: category.active,
      },
      categorySubcategories(category)
    );
    setEditorOpen(true);
  }

  const onSubmit = async (values: CategoryFormValues) => {
    if (imagePending) return;
    const cleaned = normalizeSubcategories(formSubcategories);
    if (cleaned.length === 0) {
      setSubcategoryError(
        "Add at least one subcategory (for example Leather Jackets) before saving."
      );
      return;
    }
    const editing = categories.find((category) => category.id === editingId);
    // Theme accents are no longer chosen here: new categories cycle through the
    // existing panel accents so the home "shop by sport" tiles stay varied.
    const accentIndex =
      editing?.gradientIndex ?? (Number(values.order) - 1) % 5;
    try {
      const id = await saveCategory(
        {
          name: values.name.trim(),
          slug: slugify(values.name),
          description: values.description.trim(),
          imageUrl: values.imageUrl.trim(),
          imageIndex: accentIndex,
          gradientIndex: accentIndex,
          order: Number(values.order),
          active: values.active,
          subcategories: cleaned,
        },
        editingId
      );
      await onRefresh();
      clearDraft(id);
      setSelectedId(id);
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

  // --- Group panel handlers ------------------------------------------------
  function selectCategory(categoryId: string) {
    setSelectedId(categoryId);
    setNewGroupName("");
    setPanelError("");
  }

  function setSubcategoryDraft(next: string[]) {
    if (!selected) return;
    setPanelError("");
    setDrafts((current) => ({ ...current, [selected.id]: next }));
  }

  function addGroup() {
    if (!selected) return;
    const name = normalizeSubcategoryName(newGroupName);
    if (!name) {
      setPanelError("Type a subcategory name first, for example Leather Jackets.");
      return;
    }
    if (subcategories.length >= MAX_SUBCATEGORIES) {
      setPanelError(`That is the maximum of ${MAX_SUBCATEGORIES} subcategories.`);
      return;
    }
    if (subcategories.some((item) => subcategorySlug(item) === subcategorySlug(name))) {
      setPanelError(`“${name}” is already a subcategory of ${selected.name}.`);
      return;
    }
    setSubcategoryDraft([...subcategories, name]);
    setNewGroupName("");
  }

  function saveGroups() {
    if (!selected || savingGroups) return;
    const names = normalizeSubcategories(subcategories);
    if (names.length === 0) {
      setPanelError("Add at least one subcategory to this category.");
      return;
    }
    setSavingGroups(true);
    setPanelError("");
    void (async () => {
      try {
        await saveSubcategories(selected.id, names);
        await onRefresh();
        clearDraft(selected.id);
        showToast(`Groups saved for ${selected.name} ✓`);
      } catch (err) {
        setPanelError(
          err instanceof Error ? err.message : "Could not save subcategories."
        );
      } finally {
        setSavingGroups(false);
      }
    })();
  }

  function discardGroups() {
    if (!selected) return;
    clearDraft(selected.id);
    setPanelError("");
    setNewGroupName("");
  }

  return (
    <div className="adm-cat-workspace">
      <div className="adm-cat-stats">
        <AdminStatGrid label="Category summary">
          <AdminStat title="Categories" value={categories.length} />
          <AdminStat title="Live in shop" value={activeCount} />
          <AdminStat title="Subcategories" value={subcategoryCount} />
          <AdminStat title="Products without subcategory" value={productsWithoutSubcategory} />
        </AdminStatGrid>
      </div>

      <ol className="adm-cat-steps" aria-label="How categories work">
        <li>
          <b>1</b>
          <span>
            Create a category with at least one subcategory — it becomes a card
            on the home page and a page in the shop.
          </span>
        </li>
        <li>
          <b>2</b>
          <span>
            Add more subcategories here for customers to browse, like Jackets →
            Leather, Denim, Bomber.
          </span>
        </li>
        <li>
          <b>3</b>
          <span>
            Every product picks a category and one of its subcategories when you
            add it.
          </span>
        </li>
      </ol>

      <div className="adm-cat-layout">
        {/* Category list ------------------------------------------------- */}
        <section className="adm-cat-column" aria-labelledby="adm-cat-list-heading">
          <div className="adm-cat-column-head">
            <div>
              <h2 id="adm-cat-list-heading">Your categories</h2>
              <p className="mut">
                {categories.length === 0
                  ? "Nothing here yet — create your first category."
                  : `${categories.length} ${categories.length === 1 ? "category" : "categories"} · pick one to edit its subcategories`}
              </p>
            </div>
            <button type="button" className="btn adm-cat-add" onClick={openCreate}>
              <span aria-hidden="true">＋</span> Add category
            </button>
          </div>

          {categories.length > 0 ? (
            <ul className="adm-cat-list">
              {categories.map((category, position) => {
                const names = categorySubcategories(category);
                const isSelected = selected?.id === category.id;
                const totalProducts =
                  productsPerCategory.get(category.name) ?? 0;
                return (
                  <li
                    key={category.id}
                    className={`adm-cat-card${isSelected ? " is-active" : ""}`}
                  >
                    <button
                      type="button"
                      className="adm-cat-select"
                      aria-pressed={isSelected}
                      aria-controls="manage-subcategories"
                      onClick={() => selectCategory(category.id)}
                    >
                      <span className="adm-cat-index" aria-hidden="true">
                        {cardIndex(position)}
                      </span>
                      <span className="adm-cat-body">
                        <span className="adm-cat-name">{category.name}</span>
                        <span className="adm-cat-meta">
                          /{category.slug} · {subcategoryLabel(names.length)} ·{" "}
                          {productLabel(totalProducts)}
                        </span>
                        {names.length > 0 ? (
                          <span className="adm-cat-tags">
                            {names.slice(0, 4).map((name) => (
                              <span key={subcategorySlug(name)} className="adm-cat-tag">
                                {name}
                              </span>
                            ))}
                            {names.length > 4 ? (
                              <span className="adm-cat-tag is-more">
                                +{names.length - 4}
                              </span>
                            ) : null}
                          </span>
                        ) : (
                          <span className="adm-cat-tags">
                            <span className="adm-cat-tag is-empty">
                              No subcategories yet
                            </span>
                          </span>
                        )}
                      </span>
                      <span
                        className={`adm-cat-pill${category.active ? " is-live" : " is-hidden"}`}
                      >
                        {category.active ? "Live" : "Hidden"}
                      </span>
                    </button>
                    <div className="adm-cat-actions">
                      <button
                        type="button"
                        className="ch"
                        disabled={isSubmitting || imagePending}
                        onClick={() => openEdit(category)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="ch adm-cat-delete"
                        disabled={isSubmitting || imagePending}
                        onClick={() => setDeleteTarget(category)}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="adm-cat-empty">
              <p>No categories yet.</p>
              <button type="button" className="btn" onClick={openCreate}>
                Create your first category
              </button>
            </div>
          )}
        </section>

        {/* Group panel --------------------------------------------------- */}
        <section
          className="adm-cat-panel"
          id="manage-subcategories"
          aria-labelledby="adm-cat-panel-heading"
        >
          {selected ? (
            <>
              <header className="adm-cat-panel-head">
                <span className="adm-cat-kicker">Subcategories</span>
                <h2 id="adm-cat-panel-heading">{selected.name}</h2>
                <p className="mut">
                  Subcategories customers can browse inside this category. Every
                  product in {selected.name} must belong to one subcategory.
                </p>
              </header>

              <div className="adm-cat-add-group">
                <label className="l" htmlFor="adm-new-group">
                  Add a subcategory
                </label>
                <div className="adm-cat-add-row">
                  <input
                    className="fi"
                    id="adm-new-group"
                    type="text"
                    maxLength={MAX_SUBCATEGORY_LENGTH}
                    value={newGroupName}
                    placeholder="e.g. Leather Jackets"
                    onChange={(event) => {
                      setNewGroupName(event.target.value);
                      setPanelError("");
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter") return;
                      event.preventDefault();
                      addGroup();
                    }}
                  />
                  <button
                    type="button"
                    className="btn adm-cat-add-group-btn"
                    onClick={addGroup}
                    disabled={subcategories.length >= MAX_SUBCATEGORIES}
                  >
                    Add
                  </button>
                </div>
              </div>

              {subcategories.length > 0 ? (
                <ul className="adm-cat-groups">
                  {subcategories.map((name, index) => {
                    const count = countInSubcategory(selected, name);
                    return (
                      <li key={index} className="adm-cat-group">
                        <span className="adm-cat-group-index" aria-hidden="true">
                          {cardIndex(index)}
                        </span>
                        <input
                          className="fi"
                          type="text"
                          maxLength={MAX_SUBCATEGORY_LENGTH}
                          value={name}
                          aria-label={`${selected.name} subcategory ${index + 1}`}
                          placeholder="Group name"
                          onChange={(event) => {
                            const next = [...subcategories];
                            next[index] = event.target.value;
                            setSubcategoryDraft(next);
                          }}
                        />
                        <span
                          className={`adm-cat-group-count${count === 0 ? " is-empty" : ""}`}
                        >
                          {subcategoriesDirty ? "unsaved" : productLabel(count)}
                        </span>
                        <button
                          type="button"
                          className="adm-cat-remove"
                          aria-label={`Remove ${name || "subcategory"}`}
                          title="Remove subcategory"
                          onClick={() =>
                            setSubcategoryDraft(subcategories.filter((_, pos) => pos !== index))
                          }
                        >
                          ×
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="adm-cat-groups-empty">
                  <b>No subcategories yet</b>
                  <p>
                    Add the first one above — for example “Leather Jackets”. A
                    category needs at least one subcategory before products can use
                    it.
                  </p>
                </div>
              )}

              <div className="adm-cat-panel-foot">
                <div
                  className={`adm-cat-panel-status${subcategoriesDirty ? " is-dirty" : ""}`}
                  role="status"
                >
                  {subcategoriesDirty
                    ? "Unsaved changes"
                    : normalizeSubcategories(savedSubcategories).length === 0
                      ? "No subcategories saved yet"
                      : `${subcategoryLabel(normalizeSubcategories(savedSubcategories).length)} saved`}
                </div>
                <div className="adm-cat-panel-actions">
                  {subcategoriesDirty ? (
                    <button
                      type="button"
                      className="ch"
                      onClick={discardGroups}
                      disabled={savingGroups}
                    >
                      Discard
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="btn"
                    onClick={saveGroups}
                    disabled={!subcategoriesDirty || savingGroups}
                  >
                    {savingGroups ? "Saving…" : "Save subcategories"}
                  </button>
                </div>
              </div>
              <FieldError message={panelError} />
              <p className="adm-cat-hint">
                Renaming a subcategory moves its products to the new name.
                Removing one keeps its products on that label until you re-assign
                them from the product editor.
              </p>
            </>
          ) : (
            <div className="adm-cat-empty">
              <p>Create a category to start adding subcategories.</p>
              <button type="button" className="btn" onClick={openCreate}>
                Add category
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Category editor ------------------------------------------------- */}
      {editorOpen && (
        <CatalogDialog
          title={editingId ? "Edit category" : "Add category"}
          busy={isSubmitting || imagePending}
          onDismiss={() => setEditorOpen(false)}
        >
          <form
            className="adm-editor adm-dialog-form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <FieldLabel htmlFor="c-name" label="Category name" required />
            <input
              className={`fi ${errors.name ? "fi-err" : ""}`}
              id="c-name"
              type="text"
              placeholder="e.g. Jackets"
              {...register("name", {
                validate: (value) =>
                  Boolean(slugify(value)) ||
                  "Enter a category name with letters or numbers.",
              })}
            />
            <FieldError message={errors.name?.message} />

            <FieldLabel htmlFor="c-desc" label="Description" required />
            <textarea
              className={`fi ${errors.description ? "fi-err" : ""}`}
              id="c-desc"
              placeholder="Shown on the category page and category cards."
              {...register("description", {
                validate: (value) =>
                  Boolean(value.trim()) || "Description is required.",
              })}
            />
            <FieldError message={errors.description?.message} />

            <FieldLabel htmlFor="c-order" label="Display order" required />
            <input
              className={`fi ${errors.order ? "fi-err" : ""}`}
              id="c-order"
              type="number"
              min="1"
              {...register("order", {
                required: "Display order is required.",
                validate: (value) =>
                  (Number.isInteger(Number(value)) && Number(value) >= 1) ||
                  "Enter a whole number of at least 1.",
              })}
            />
            <FieldError message={errors.order?.message} />

            <div className="adm-subcategories">
              <span className="l">
                Subcategories<span className="req-star" aria-hidden="true"> *</span>
              </span>
              <p className="mut" style={{ margin: "0 0 8px", fontSize: 13 }}>
                Add at least one subcategory customers can browse. Example: Jackets →
                Leather Jackets, Denim Jackets, Bomber Jackets, Winter Jackets.
                You can also edit these later from the Subcategories panel on
                this page.
              </p>
              <div className="adm-cat-add-row">
                <input
                  className="fi"
                  id="c-new-sub"
                  type="text"
                  maxLength={MAX_SUBCATEGORY_LENGTH}
                  value={formNewSubcategory}
                  placeholder="e.g. Leather Jackets"
                  aria-label="New subcategory name"
                  onChange={(event) => {
                    setFormNewSubcategory(event.target.value);
                    setSubcategoryError("");
                  }}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter") return;
                    event.preventDefault();
                    addFormSubcategory();
                  }}
                />
                <button
                  type="button"
                  className="ch"
                  onClick={addFormSubcategory}
                  disabled={formSubcategories.length >= MAX_SUBCATEGORIES}
                >
                  Add
                </button>
              </div>

              {formSubcategories.length > 0 ? (
                <ul className="adm-cat-groups is-compact">
                  {formSubcategories.map((name, index) => (
                    <li key={index} className="adm-cat-group">
                      <span className="adm-cat-group-index" aria-hidden="true">
                        {cardIndex(index)}
                      </span>
                      <input
                        className="fi"
                        type="text"
                        maxLength={MAX_SUBCATEGORY_LENGTH}
                        value={name}
                        aria-label={`Subcategory ${index + 1}`}
                        placeholder="Group name"
                        onChange={(event) =>
                          renameFormSubcategory(index, event.target.value)
                        }
                      />
                      <button
                        type="button"
                        className="adm-cat-remove"
                        aria-label={`Remove ${name || "subcategory"}`}
                        title="Remove"
                        onClick={() => removeFormSubcategory(index)}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mut" style={{ margin: "8px 0 0", fontSize: 13 }}>
                  No subcategories added yet — this category cannot be saved
                  without at least one.
                </p>
              )}
              <FieldError message={subcategoryError} />
            </div>

            <input
              type="hidden"
              {...register("imageUrl", {
                validate: (value) =>
                  Boolean(value.trim()) || "Add and apply a category image.",
              })}
            />
            <CatalogImageField
              key={editorVersion}
              id="c-img"
              label="Category image"
              folder="categories"
              value={image}
              disabled={isSubmitting}
              onBusy={setImagePending}
              onChange={(url) =>
                setValue("imageUrl", url, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />
            <FieldError message={errors.imageUrl?.message} />

            <FieldLabel htmlFor="c-active" label="Visibility" required />
            <select
              className="fi"
              id="c-active"
              value={active ? "visible" : "hidden"}
              onChange={(event) =>
                setValue("active", event.target.value === "visible", {
                  shouldDirty: true,
                })
              }
            >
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
        </CatalogDialog>
      )}

      {deleteTarget && (
        <ConfirmCatalogDelete
          kind="category"
          name={deleteTarget.name}
          onDismiss={() => setDeleteTarget(null)}
          onConfirm={async () => {
            await removeCategory(deleteTarget.id);
            showToast("Category deleted");
            void onRefresh().catch(() =>
              showToast("Deleted. Refresh the list to see the change.")
            );
          }}
        />
      )}
    </div>
  );
}
