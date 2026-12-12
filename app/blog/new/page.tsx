import { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SiteShell } from "@/components/site/SiteShell";
import { Container } from "@/components/site/Container";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Button } from "@/components/site/Button";
import { createPost } from "./actions";

export const metadata: Metadata = {
  title: "Write a Post | Jyotirveda Gurukulam",
  robots: { index: false, follow: false },
};

const field =
  "mt-1.5 w-full rounded-xl bg-white px-4 py-3 text-sm text-brand-dark ring-1 ring-brand-dark/15 placeholder:text-brand-dark/35 focus:outline-none focus:ring-2 focus:ring-brand-gold/70";
const label = "block text-sm font-semibold text-brand-dark";

export default async function NewPostPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: admin } = await supabase.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();

  return (
    <SiteShell>
      <main className="py-12 sm:py-16">
        <Container>
          <SectionHeading
            eyebrow="Jyotisha Vani"
            title="Write a New Post"
            description="Published posts appear on the blog immediately."
            align="center"
          />

          {!admin ? (
            <div className="mx-auto mt-10 max-w-xl rounded-3xl bg-white/60 p-10 text-center ring-1 ring-brand-dark/8">
              <p className="font-medium text-brand-dark/70">Only blog admins can publish posts.</p>
              <p className="mt-2 text-sm text-brand-dark/50">Signed in as {user.email}.</p>
            </div>
          ) : (
            <form action={createPost} className="mx-auto mt-10 max-w-3xl space-y-6 rounded-3xl bg-white/60 p-6 ring-1 ring-brand-dark/8 sm:p-10">
              {error ? (
                <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
                  {error}
                </p>
              ) : null}

              <div>
                <label htmlFor="title" className={label}>Title</label>
                <input id="title" name="title" required minLength={3} maxLength={200} className={field} placeholder="Understanding Shani Sade Sati" />
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="category" className={label}>Category</label>
                  <input id="category" name="category" defaultValue="Vedic Astrology" maxLength={60} className={field} />
                </div>
                <div>
                  <label htmlFor="excerpt" className={label}>
                    Short summary <span className="font-normal text-brand-dark/45">(optional)</span>
                  </label>
                  <input id="excerpt" name="excerpt" maxLength={300} className={field} placeholder="Shown on the blog card" />
                </div>
              </div>

              <div>
                <label htmlFor="body" className={label}>Post</label>
                <textarea id="body" name="body" required minLength={50} rows={18} className={`${field} font-mono leading-relaxed`} aria-describedby="body-help" />
                <p id="body-help" className="mt-2 text-xs leading-relaxed text-brand-dark/55">
                  Leave a blank line between paragraphs. <code>## Heading</code>, <code>### Subheading</code>,{" "}
                  <code>- bullet</code>, <code>&gt; quote</code>, <code>**bold**</code>, <code>[link text](https://…)</code>.
                </p>
              </div>

              <div className="flex justify-end">
                <Button type="submit">Publish Post</Button>
              </div>
            </form>
          )}
        </Container>
      </main>
    </SiteShell>
  );
}
