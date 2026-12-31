"use client";

import { useAdminData } from "@/components/admin/AdminShell";
import { ADMIN_SECTIONS } from "@/components/admin/nav";
import { BlogsManager } from "@/components/admin/BlogsManager";

export default function AdminBlogsPage() {
  const { blogs, loadAdminData } = useAdminData();

  return (
    <>
      <p className="adm-page-lead">
        {ADMIN_SECTIONS.blogs.subtitle}
      </p>
      <section className="adm-stage">
        <BlogsManager blogs={blogs} onRefresh={loadAdminData} />
      </section>
    </>
  );
}
