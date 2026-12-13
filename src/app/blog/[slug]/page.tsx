import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { PortableContent, CmsSections } from "@/components/cms-content";
import { SnackboxOverlay } from "@/lib/cms/Overlay";
import { stegaClean } from "@/lib/cms/sdk";
import { imageUrl } from "@/lib/cms/content";
import { draftMode } from "next/headers";
import { CaretRight, CalendarBlank, Clock, Tag, MapPin, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import {
  getBlogPostBySlug,
  getBlogPosts,
  getRelatedPosts,
  getCategoryLabel,
  formatBlogDate,
  extractFaqs,
} from "@/lib/blog";
import { blogPostSchema, breadcrumbSchema, faqPageSchema } from "@/lib/schema";
import { BlogCard } from "@/components/blog-card";
import { AuthorBio } from "@/components/author-bio";
import { AdSlot, ADS_ENABLED } from "@/components/ad-slot";
import { WaveDivider } from "@/components/wave-divider";
import { clampDescription } from "@/lib/seo-utils";
import { jsonLd } from "@/lib/json-ld";

// New CMS slugs render on demand without another deployment.
export const dynamicParams = true;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return (await getBlogPosts(undefined, true)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return {};

  const ogImage = imageUrl(post.seo?.image) || post.image || "/og-image.png";
  // Root layout applies "%s | GroomLocal", so strip any trailing brand suffix saved in CMS SEO titles.
  const title = stegaClean(post.seo?.title || post.title).replace(/\s*\|\s*GroomLocal\s*$/i, "").trim();
  const desc = clampDescription(stegaClean(post.seo?.description || post.excerpt));

  return {
    title,
    description: desc,
    robots: post.seo?.noIndex || (await draftMode()).isEnabled ? {index:false,follow:true} : undefined,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      title,
      description: desc,
      type: "article",
      url: `/blog/${post.slug}`,
      siteName: "GroomLocal",
      publishedTime: post.date,
      modifiedTime: post.dateModified || post.date,
      authors: [stegaClean(post.author.name)],
      images: [{ url: ogImage, width: 1200, height: 630, alt: stegaClean(post.seo?.imageAlt || post.title) }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [ogImage],
    },
  };
}

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) notFound();

  const related = await getRelatedPosts(slug, 3);
  const categoryLabel = getCategoryLabel(post.category);
  const wordCount = post.content.trim().split(/\s+/).filter(Boolean).length;
  const faqs = extractFaqs(post);

  const breadcrumbs = [
    { name: "Home", href: "/" },
    { name: "Grooming Guides", href: "/blog" },
    { name: post.title, href: `/blog/${post.slug}` },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <SnackboxOverlay documents={[{docId:post.id,title:post.title}]} />
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(blogPostSchema(post, {
            wordCount,
            articleSection: categoryLabel,
            keywords: post.tags,
          })),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(breadcrumbSchema(breadcrumbs)),
        }}
      />
      {faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd(faqPageSchema(faqs)),
          }}
        />
      )}

      {/* Hero */}
      <section className="page-band page-band-article relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            {/* Text Content */}
            <div className="md:pb-16">
              <nav className="flex flex-wrap items-center gap-1.5 text-xs text-slate-700 mb-5 font-semibold tracking-wide">
                <Link href="/" className="hover:text-slate-900 transition-colors">Home</Link>
                <CaretRight weight="bold" className="w-3 h-3 text-slate-500" />
                <Link href="/blog" className="hover:text-slate-900 transition-colors">Grooming Guides</Link>
                <CaretRight weight="bold" className="w-3 h-3 text-slate-500" />
                <span className="text-slate-900 truncate max-w-[200px]">{post.title}</span>
              </nav>

              <span className="inline-block text-xs font-semibold text-slate-800 bg-white/20 rounded-full px-3 py-1 mb-4">
                {categoryLabel}
              </span>

              <h1 className="font-heading text-3xl md:text-5xl font-bold !text-slate-900 mb-4 leading-tight">
                {post.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                <span className="flex flex-wrap items-center gap-1.5">
                  <CalendarBlank weight="bold" className="w-4 h-4" />
                  <span>Published <time dateTime={post.date}>{formatBlogDate(post.date)}</time></span>
                  {post.dateModified && post.dateModified !== post.date && (
                    <span> · Updated <time dateTime={post.dateModified}>{formatBlogDate(post.dateModified)}</time></span>
                  )}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock weight="bold" className="w-4 h-4" />
                  {post.readTime}
                </span>
                <span className="text-slate-800 font-medium">
                  By {post.author.name}
                </span>
              </div>
            </div>

            {/* Image Content */}
            {post.image && (
              <div className="flex justify-center md:justify-end items-end h-full w-full mt-8 md:mt-0">
                <Image
                  src={post.image}
                  alt={post.imageAlt || post.title}
                  width={700}
                  height={700}
                  fetchPriority="high"
                  loading="eager"
                  sizes="(max-width: 640px) 220px, (max-width: 768px) 280px, 350px"
                  className="w-[220px] sm:w-[280px] md:w-[350px] h-auto object-contain drop-shadow-xl z-20 relative"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="relative z-0">
        <WaveDivider variant="gentle" fromColor="#4ECDC4" toColor="#FFFFFF" />
      </div>

      {/* Article Body */}
      <article className="bg-white py-10 flex-1">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="prose-custom space-y-6">
            <PortableContent blocks={post.body} />
            <CmsSections sections={post.sections} />
          </div>

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="mt-10 pt-6 border-t border-border">
              <div className="flex items-center gap-2 flex-wrap">
                <Tag weight="bold" className="w-4 h-4 text-text-muted" />
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs bg-bg rounded-full px-3 py-1 text-text-muted font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Directory & Quotes Conversion Bridge */}
          <aside className="mt-10 rounded-2xl border border-border bg-bg p-6 sm:p-7">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-accent-ink mb-2">
              <MapPin weight="fill" className="w-4 h-4 text-brand-secondary" />
              Washington &amp; Oregon Directory
            </div>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-brand-primary mb-2">
              Compare local dog groomers and prices near you
            </h2>
            <p className="text-sm text-text-muted mb-5">
              Browse local salons and mobile groomers across Washington and Oregon, compare published menu prices, or tell us what your dog needs.
            </p>
            <div className="flex flex-wrap gap-3 mb-5">
              <Link
                href="/dog-grooming"
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary/90 transition-colors"
              >
                Browse PNW Groomers
                <ArrowRight weight="bold" className="w-4 h-4" />
              </Link>
              <Link
                href="/get-quotes"
                className="inline-flex items-center gap-1.5 rounded-full bg-white border border-border px-5 py-2.5 text-sm font-semibold text-brand-primary hover:border-brand-primary/40 transition-colors"
              >
                Request Local Grooming Quotes
              </Link>
              <Link
                href="/services/mobile-grooming"
                className="inline-flex items-center gap-1.5 rounded-full bg-white border border-border px-5 py-2.5 text-sm font-semibold text-brand-primary hover:border-brand-primary/40 transition-colors"
              >
                Mobile Dog Groomers
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
              <span className="font-semibold text-brand-primary">Popular cities:</span>
              {[
                { label: "Seattle, WA", href: "/dog-grooming/wa/seattle" },
                { label: "Tacoma, WA", href: "/dog-grooming/wa/tacoma" },
                { label: "Lakewood, WA", href: "/dog-grooming/wa/lakewood" },
                { label: "Vancouver, WA", href: "/dog-grooming/wa/vancouver" },
                { label: "Spokane, WA", href: "/dog-grooming/wa/spokane" },
                { label: "Eugene, OR", href: "/dog-grooming/or/eugene" },
                { label: "Bend, OR", href: "/dog-grooming/or/bend" },
                { label: "Bellingham, WA", href: "/dog-grooming/wa/bellingham" },
              ].map((city) => (
                <Link
                  key={city.href}
                  href={city.href}
                  className="rounded-full bg-white px-3 py-1 font-medium text-brand-primary border border-border hover:border-brand-secondary transition-colors"
                >
                  {city.label}
                </Link>
              ))}
            </div>
          </aside>

          {/* Author Bio */}
          <div className="mt-8">
            <AuthorBio author={post.author} />
          </div>

          {/* In-article ad (hidden unless NEXT_PUBLIC_SHOW_ADS=true) */}
          {ADS_ENABLED && (
            <div className="mt-8">
              <AdSlot slot="blog-article" format="leaderboard" />
            </div>
          )}
        </div>
      </article>

      <WaveDivider variant="asymmetric" fromColor="#FFFFFF" toColor="#FDF8F0" />

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="bg-bg py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-heading text-2xl font-semibold text-brand-primary mb-6">
              Related Articles
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((rPost) => (
                <BlogCard key={rPost.slug} post={rPost} />
              ))}
            </div>
          </div>
        </section>
      )}

      <WaveDivider variant="footer" fromColor="#FDF8F0" toColor="#4ECDC4" />
    </div>
  );
}
