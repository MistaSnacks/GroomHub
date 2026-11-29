import { MarketingBody } from "@/components/marketing-body";
import { getMarketingPage, marketingMetadata } from "@/lib/cms/marketing";
import { marketingSection } from "@/lib/marketing-copy";
import { MarketingHeading } from "@/components/marketing-heading";
import { SnackboxOverlay } from "@/lib/cms/Overlay";
import { editableField } from "@/lib/cms/sdk";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Users,
  ChatCircleText,
  ChartBar,
  ShieldCheck,
  Check,
} from "@phosphor-icons/react/dist/ssr";
import { MauiMascot } from "@/components/maui-mascot";
import { WaveDivider } from "@/components/wave-divider";
import { AnimatedSection, AnimatedItem } from "@/components/animated-section";

const fallbackMetadata: Metadata = {
  title: "For Groomers | List Your Business",
  description:
    "List your grooming business where Washington and Oregon dog owners look for a groomer. Free to list and free to keep.",
  alternates: { canonical: "/for-groomers" },
  openGraph: {
    title: "For Groomers | List Your Business",
    description: "List your grooming business where Washington and Oregon dog owners look for a groomer. Free to list and free to keep.",
    type: "website",
    url: "/for-groomers",
    siteName: "GroomLocal",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "List your grooming business on GroomLocal" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "For Groomers | List Your Business",
    description: "List your grooming business where Washington and Oregon dog owners look for a groomer. Free to list and free to keep.",
    images: ["/og-image.png"],
  },
};

const features = [
  {
    icon: Users,
    title: "Reach More Pet Parents",
    desc: "Make your business discoverable to pet owners searching in your area.",
    colored: false,
  },
  {
    icon: ChatCircleText,
    title: "Hear From Pet Parents",
    desc: "Pet parents can send you a message from your profile. It goes to your email and your dashboard inbox.",
    colored: true,
    color: "teal" as const,
  },
  {
    icon: ChartBar,
    title: "Manage Your Listing",
    desc: "Update photos, hours, services, and contact info from your dashboard anytime.",
    colored: false,
  },
  {
    icon: ShieldCheck,
    title: "Build Trust with Badges",
    desc: 'Show an "Owner Confirmed" badge so pet parents know your details come straight from you.',
    colored: true,
    color: "amber" as const,
  },
];

const steps = [
  {
    step: "1",
    title: "Claim Your Listing",
    desc: "Search for your business and claim it, or create a new one in under 5 minutes.",
  },
  {
    step: "2",
    title: "Add Your Details",
    desc: "Upload photos, set your services and pricing, add your hours, and write your description.",
  },
  {
    step: "3",
    title: "Get Found",
    desc: "Existing listings stay visible while you claim them. New businesses can add themselves from the Get Listed page and go live right away.",
  },
];

export async function generateMetadata() {return marketingMetadata(await getMarketingPage("for-groomers"),fallbackMetadata);}

export default async function ForGroomersPage() {
  const copy=await getMarketingPage("for-groomers");
  const section=(key:string)=>marketingSection(copy,key);
  return (
    <>
      {copy?._id && <SnackboxOverlay documents={[{docId:copy._id,title:"For Groomers"}]} />}
      {/* Hero */}
      <section className="page-band relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
            <div className="flex-[1.5] text-center lg:text-left">
              <p className="text-xs font-semibold uppercase tracking-widest text-brand-accent mb-3">
                {copy?.eyebrow ?? "For Groomers"}
              </p>
              <h1 {...(copy?._id ? editableField(copy._id,"title") : {})} className="font-heading text-4xl md:text-5xl font-bold mb-4 text-brand-primary">
                <MarketingHeading text={copy?.title ?? "Help local dog owners find you."} emphasis={copy?.emphasis ?? "find you."} className="text-brand-secondary italic" />
              </h1>
              <p className="text-lg text-text-muted mb-8 max-w-xl mx-auto lg:mx-0">
                {copy?.intro ?? "Help local pet parents discover your business, explore your services, and contact you directly."}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link
                  href={copy?.primaryCta?.href || "/get-listed#claim"}
                  className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-brand-primary text-white font-bold text-lg hover:bg-brand-primary/90 transition-all w-full sm:w-auto"
                >
                  {copy?.primaryCta?.label ?? "Claim Your Free Listing"}
                </Link>
                <Link
                  href={copy?.secondaryCta?.href || "/pricing"}
                  className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-white border border-border text-brand-primary font-bold text-lg hover:bg-surface transition-all w-full sm:w-auto"
                >
                  {copy?.secondaryCta?.label ?? "View Pricing"}
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-6 justify-center lg:justify-start text-sm text-text-muted">
                <span className="flex items-center gap-1.5"><Check weight="bold" className="text-brand-accent" /> {copy?.badges?.[0] ?? "Free to list"}</span>
                <span className="flex items-center gap-1.5"><Check weight="bold" className="text-brand-accent" /> {copy?.badges?.[1] ?? "No credit card required"}</span>
                <span className="flex items-center gap-1.5"><Check weight="bold" className="text-brand-accent" /> {copy?.badges?.[2] ?? "Set up in 5 minutes"}</span>
              </div>
              <p className="mt-6 text-sm text-text-muted">
                Want the details first?{" "}
                <Link href="/pricing" className="font-semibold text-brand-primary underline underline-offset-2 hover:text-brand-accent">
                  Compare free and claimed listings
                </Link>
                .
              </p>
            </div>

            <div className="flex-1 flex justify-center">
              <MauiMascot src={copy?.heroSrc || "/maui-assets/14-maui-sitting-pretty-alt.png?v=maui-20260904-alpha1"} alt={copy?.heroAlt} size={360} priority />
            </div>
          </div>
        </div>
      </section>

      <WaveDivider variant="gentle" fromColor="#4ECDC4" toColor="#FFFFFF" />

      {/* Features - 2x2 grid with colored accents */}
      <section className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-accent mb-2">
              {section("features").eyebrow ?? "Why GroomLocal"}
            </p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-brand-primary mb-2">
              {section("features").heading ?? "What you get"}
            </h2>
            <p className="text-text-muted">{section("features").intro ?? "Tools built specifically for PNW pet grooming businesses."}</p>
          </div>
          <AnimatedSection variant="stagger" className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {features.map((feature,index)=>({...feature,title:section(`feature-${index+1}`).heading ?? feature.title,desc:section(`feature-${index+1}`).intro ?? feature.desc})).map(({ icon: Icon, title, desc, colored, color }) => {
              const bgClass = colored
                ? color === "teal"
                  ? "paws bg-brand-accent text-brand-primary"
                  : "paws bg-brand-secondary text-brand-primary"
                : "bg-white border border-border text-brand-primary";
              const iconBgClass = colored
                ? "bg-white/30"
                : "bg-surface border border-border";

              return (
                <AnimatedItem key={title}>
                  <div className={`${bgClass} rounded-2xl p-6 md:p-8 h-full`}>
                    <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${iconBgClass}`}>
                      <Icon weight="duotone" className="h-6 w-6" />
                    </div>
                    <h3 className="font-heading font-bold text-lg mb-2">{title}</h3>
                    <p className={`text-sm leading-relaxed ${colored ? "opacity-85" : "text-text-muted"}`}>{desc}</p>
                  </div>
                </AnimatedItem>
              );
            })}
          </AnimatedSection>
        </div>
      </section>

      <WaveDivider variant="asymmetric" fromColor="#FFFFFF" toColor="#FDF8F0" />

      {/* How It Works - 3 steps */}
      <section className="bg-bg py-16 md:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-accent mb-2">
              {section("steps").eyebrow ?? "Getting Started"}
            </p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-brand-primary mb-2">
              {section("steps").heading ?? "How It Works"}
            </h2>
          </div>
          <AnimatedSection variant="stagger" className="relative">
            {/* Dashed connector line */}
            <div className="absolute left-6 top-8 bottom-8 w-px border-l-2 border-dashed border-border hidden md:block" />

            <div className="space-y-8">
              {steps.map((step,index)=>({...step,title:section(`step-${index+1}`).heading ?? step.title,desc:section(`step-${index+1}`).intro ?? step.desc})).map(({ step, title, desc }) => (
                <AnimatedItem key={step}>
                  <div className="flex items-start gap-6">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-brand-primary text-white font-heading font-bold text-lg shrink-0 relative z-10">
                      {step}
                    </div>
                    <div className="pt-2">
                      <h3 className="font-heading font-bold text-lg text-brand-primary mb-1">{title}</h3>
                      <p className="text-text-muted text-sm">{desc}</p>
                    </div>
                  </div>
                </AnimatedItem>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Final CTA - Coral */}
      <WaveDivider variant="steep" fromColor="#FDF8F0" toColor="#FF7E67" />

      <section className="band bg-brand-accent py-16 md:py-20 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 flex justify-center -mb-8">
              <MauiMascot src={section("closing").imageSrc || "/maui-assets/14-maui-sitting-pretty-alt.png?v=maui-20260904-alpha1"} alt={section("closing").imageAlt} size={320} />
            </div>
            <div className="flex-[1.5] text-center md:text-left text-brand-primary">
              <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
                {section("closing").heading ?? "Ready to claim your listing?"}
              </h2>
              <p className="text-lg text-brand-primary/85 mb-8 max-w-xl mx-auto md:mx-0">
                {section("closing").intro ?? "Your listing is free to claim and free to keep."}
              </p>
              <Link
                href={section("closing").cta?.href || "/get-listed#claim"}
                className="inline-flex items-center justify-center px-8 py-4 rounded-full bg-brand-primary text-white font-bold text-lg hover:bg-brand-primary/90 transition-all"
              >
                {section("closing").cta?.label ?? "Claim Your Free Listing"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <MarketingBody copy={copy} />
      <WaveDivider variant="footer" fromColor="#FF7E67" toColor="#FF7E67" />
    </>
  );
}
