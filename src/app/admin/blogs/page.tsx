"use client";

import { useAdminData } from "@/components/admin/AdminShell";
import { ADMIN_SECTIONS } from "@/components/admin/nav";
import { BlogsManager } from "@/components/admin/BlogsManager";

export default function AdminBlogsPage() {
  const { blogs, loadAdminData } = useAdminData();

  return (
    <>
      <p className="mut" style={{ margin: "0 0 20px", fontSize: 15 }}>
        {ADMIN_SECTIONS.blogs.subtitle}
      </p>
      <section className="adm-stage">
        <BlogsManager blogs={blogs} onRefresh={loadAdminData} />
      </section>
    </>
  );
}
