"use client";

import Link from "next/link";
import { useState, type ChangeEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  AdminStat,
  AdminStatGrid,
} from "@/components/admin/AdminToolbar";
import { FieldError, FieldLabel } from "@/components/FormPrimitives";
import { RichTextEditor } from "@/components/RichTextEditor";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import {
  removeBlogPost,
  saveBlogPost,
  slugify,
  uploadMediaFile,
} from "@/lib/store-service";
import type { BlogPostDoc } from "@/types/store";

interface BlogFormValues {
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  coverImageUrl: string;
  tags: string;
  published: boolean;
  seoTitle: string;
  seoDescription: string;
}

const EMPTY_BLOG: BlogFormValues = {
  title: "",
  slug: "",
  excerpt: "",
  contentHtml: "<p>Write your story here...</p>",
  coverImageUrl: "",
  tags: "Training, Gear",
  published: true,
  seoTitle: "",
  seoDescription: "",
};

export function BlogsManager({
  blogs,
  onRefresh,
}: {
  blogs: BlogPostDoc[];
  onRefresh: () => Promise<void>;
}) {
  const { profile } = useAuth();
  const { showToast } = useStore();
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BlogFormValues>({
    defaultValues: EMPTY_BLOG,
  });

  const contentHtml = useWatch({ control, name: "contentHtml" });

  const handleUploadCover = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile(file, "blogs");
      setValue("coverImageUrl", url, { shouldDirty: true });
      showToast("Cover uploaded ✓");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (values: BlogFormValues) => {
    try {
      await saveBlogPost(
        {
          title: values.title.trim(),
          slug: values.slug.trim() || slugify(values.title),
          excerpt: values.excerpt.trim(),
          contentHtml: values.contentHtml,
          coverImageUrl: values.coverImageUrl.trim() || undefined,
          authorName: profile?.displayName || "Yozaimpex Editorial",
          tags: values.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          published: values.published,
          seoTitle: values.seoTitle.trim() || undefined,
          seoDescription: values.seoDescription.trim() || undefined,
        },
        editingId
      );
      await onRefresh();
      showToast(editingId ? "Blog post updated ✓" : "Blog post published ✓");
      setEditingId(undefined);
      reset(EMPTY_BLOG);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save blog.");
    }
  };

  const handleDelete = async (post: BlogPostDoc) => {
    if (!window.confirm(`Delete "${post.title}"?`)) return;
    try {
      await removeBlogPost(post.id);
      await onRefresh();
      showToast("Blog deleted");
      if (editingId === post.id) {
        setEditingId(undefined);
        reset(EMPTY_BLOG);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const titleReg = register("title", { required: "Post title is required." });

  const publishedCount = blogs.filter((b) => b.published).length;

  return (
    <div className="adm-mail-manager">
      <AdminStatGrid label="Blog summary">
        <AdminStat title="Published" value={publishedCount} />
        <AdminStat title="Drafts" value={blogs.length - publishedCount} />
        <AdminStat title="Total posts" value={blogs.length} />
      </AdminStatGrid>

      <div className="adm-blog-layout">
        <form
          className="adm-settings-card adm-blog-editor-card"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <div className="adm-entity-head" style={{ marginBottom: 16 }}>
            <h2 style={{ margin: 0, fontSize: "1.25rem" }}>
              {editingId ? "Edit blog post" : "New blog post"}
            </h2>
            {editingId ? (
              <button
                type="button"
                className="ch"
                onClick={() => {
                  setEditingId(undefined);
                  reset(EMPTY_BLOG);
                }}
              >
                Cancel edit
              </button>
            ) : null}
          </div>

        <div className="two-fields">
          <div>
            <FieldLabel htmlFor="b-title" label="Title" required />
            <input
              className={`fi ${errors.title ? "fi-err" : ""}`}
              id="b-title"
              type="text"
              {...titleReg}
              onChange={(e) => {
                void titleReg.onChange(e);
                if (!editingId) {
                  setValue("slug", slugify(e.target.value));
                }
              }}
            />
            <FieldError message={errors.title?.message} />
          </div>
          <div>
            <FieldLabel htmlFor="b-slug" label="URL Slug" required />
            <input
              className={`fi ${errors.slug ? "fi-err" : ""}`}
              id="b-slug"
              type="text"
              {...register("slug", { required: "URL slug is required." })}
            />
            <FieldError message={errors.slug?.message} />
          </div>
        </div>

        <FieldLabel htmlFor="b-excerpt" label="Short excerpt" />
        <input
          className="fi"
          id="b-excerpt"
          type="text"
          {...register("excerpt")}
        />

        <FieldLabel label="Article content (Rich Text Editor)" required />
        <RichTextEditor
          value={contentHtml}
          onChange={(html) =>
            setValue("contentHtml", html, { shouldValidate: true })
          }
        />

        <div className="two-fields" style={{ marginTop: 12 }}>
          <div>
            <FieldLabel
              htmlFor="b-cover"
              label="Cover image URL (or upload)"
            />
            <input
              className="fi"
              id="b-cover"
              type="url"
              placeholder="https://..."
              {...register("coverImageUrl")}
            />
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={handleUploadCover}
              style={{ marginTop: 8, fontSize: 13 }}
            />
          </div>
          <div>
            <FieldLabel htmlFor="b-tags" label="Tags (comma-separated)" />
            <input
              className="fi"
              id="b-tags"
              type="text"
              {...register("tags")}
            />
          </div>
        </div>

        <div className="two-fields">
          <div>
            <FieldLabel htmlFor="b-seo-t" label="SEO Title (optional)" />
            <input
              className="fi"
              id="b-seo-t"
              type="text"
              {...register("seoTitle")}
            />
          </div>
          <div>
            <FieldLabel
              htmlFor="b-seo-d"
              label="SEO Meta Description (optional)"
            />
            <input
              className="fi"
              id="b-seo-d"
              type="text"
              {...register("seoDescription")}
            />
          </div>
        </div>

        <label
          className="l"
          style={{ display: "flex", gap: 8, alignItems: "center" }}
        >
          <input type="checkbox" {...register("published")} />
          Published (visible at /blog)
        </label>

          <button
            type="submit"
            className="btn"
            disabled={isSubmitting || uploading}
            style={{ border: 0, marginTop: 18 }}
          >
            {isSubmitting ? "Saving…" : editingId ? "Update post" : "Save post"}
          </button>
        </form>

        <div>
          <h2 style={{ margin: "0 0 12px", fontSize: "1.15rem" }}>All posts</h2>
          <div className="adm-catalog-rows">
            {blogs.length === 0 ? (
              <p className="adm-review-empty mut">No blog posts yet.</p>
            ) : (
              blogs.map((post) => (
                <div key={post.id} className="adm-catalog-row">
                  <div>
                    <b>{post.title}</b>
                    <div className="mut" style={{ fontSize: 13 }}>
                      /blog/{post.slug} ·{" "}
                      <span
                        className={`adm-sub-status ${post.published ? "is-active" : "is-off"}`}
                      >
                        {post.published ? "Published" : "Draft"}
                      </span>
                      {" · "}
                      {new Date(post.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {post.published ? (
                      <Link
                        href={`/blog/${encodeURIComponent(post.slug)}`}
                        className="ch"
                        target="_blank"
                      >
                        View
                      </Link>
                    ) : null}
                    <button
                      type="button"
                      className="ch"
                      onClick={() => {
                        setEditingId(post.id);
                        reset({
                          title: post.title,
                          slug: post.slug,
                          excerpt: post.excerpt,
                          contentHtml: post.contentHtml,
                          coverImageUrl: post.coverImageUrl || "",
                          tags: post.tags.join(", "),
                          published: post.published,
                          seoTitle: post.seoTitle || "",
                          seoDescription: post.seoDescription || "",
                        });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="ch adm-delete-confirm"
                      onClick={() => void handleDelete(post)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
