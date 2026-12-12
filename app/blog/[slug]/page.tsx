import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site/SiteShell";
import { Container } from "@/components/site/Container";
import { BlogPostClient } from "@/components/blog/BlogPostClient";
import { BLOG_AUTHOR, escapeHtml, getAllPostSlugs, getPostBySlug, stripHtml } from "@/lib/blog";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const slugs = await getAllPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};

  const description = post.excerpt || stripHtml(post.content).slice(0, 160);

  return {
    title: `${post.title} | Jyotirveda Gurukulam`,
    description,
    openGraph: {
      title: post.title,
      description,
      type: "article",
      publishedTime: post.published_at ?? undefined,
    },
    alternates: {
      canonical: `/blog/${slug}`,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const date = new Date(post.published_at ?? post.created_at).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <SiteShell>
      <main className="py-12 sm:py-20">
        <Container>
          <Link
            href="/blog"
            className="mb-8 inline-flex items-center text-sm font-medium text-brand-dark/60 transition-colors hover:text-brand-gold"
          >
            ← Back to Blog
          </Link>

          <BlogPostClient title={escapeHtml(post.title)} content={post.content} date={date} authorName={BLOG_AUTHOR} />
        </Container>
      </main>
    </SiteShell>
  );
}
