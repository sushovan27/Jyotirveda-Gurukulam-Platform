"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { slugify, stripHtml, textToHtml } from "@/lib/blog";

const PostSchema = z.object({
  title: z.string().trim().min(3, "Title is too short").max(200),
  category: z.string().trim().min(2).max(60),
  excerpt: z.string().trim().max(300).optional(),
  body: z.string().trim().min(50, "Post body must be at least 50 characters"),
});

function fail(message: string): never {
  redirect(`/blog/new?error=${encodeURIComponent(message)}`);
}

export async function createPost(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // RLS enforces this too; checked here for a clear error message.
  const { data: admin } = await supabase.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!admin) fail("Your account is not allowed to publish posts.");

  const parsed = PostSchema.safeParse({
    title: formData.get("title"),
    category: formData.get("category") || "Vedic Astrology",
    excerpt: formData.get("excerpt") || undefined,
    body: formData.get("body"),
  });
  if (!parsed.success) fail(parsed.error.issues[0]?.message ?? "Invalid post");

  const { title, category, excerpt, body } = parsed.data;
  const content = textToHtml(body);
  let slug = slugify(title) || `post-${Date.now().toString(36)}`;

  const { data: existing } = await supabase.from("blog_posts").select("id").eq("slug", slug).maybeSingle();
  if (existing) slug = `${slug}-${Date.now().toString(36)}`;

  // @ts-expect-error - @supabase/ssr 0.6 types resolve inserts to never with supabase-js 2.8x
  const { error } = await supabase.from("blog_posts").insert({
    slug,
    title,
    category,
    excerpt: excerpt || stripHtml(content).slice(0, 180),
    content,
    author_id: user.id,
    published_at: new Date().toISOString(),
  });
  if (error) fail(`Could not publish: ${error.message}`);

  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/sitemap.xml");
  redirect(`/blog/${slug}`);
}
