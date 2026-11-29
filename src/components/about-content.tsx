import Link from "next/link";
import { MauiMascot } from "./maui-mascot";
import { Heart, Star, Leaf, Users } from "@phosphor-icons/react/dist/ssr";
import { WaveDivider } from "./wave-divider";

import { marketingSection, fillMarketingCounts, type MarketingCopy } from "@/lib/marketing-copy";
import { MarketingHeading } from "./marketing-heading";
import { editableField } from "@/lib/cms/sdk";

interface AboutContentProps {
  copy?: MarketingCopy;
  metrics: {
    totalGroomers: number;
    citiesCovered: number;
    statesCovered: number;
  };
}

export function AboutContent({ metrics, copy }: AboutContentProps) {
  const section=(key:string)=>marketingSection(copy,key);
  return (
    <div className="min-h-screen text-brand-primary overflow-x-clip">

      {/* Hero */}
      <section className="page-band page-band-coral relative pt-20 pb-16 md:pt-28 md:pb-20 bg-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div
            className="text-center max-w-3xl mx-auto"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-accent mb-3">
              {copy?.eyebrow ?? "Our Story"}
            </p>
            <h1 {...(copy?._id ? editableField(copy._id,"title") : {})} className="font-heading text-5xl md:text-6xl font-bold mb-6 text-brand-primary">
              <MarketingHeading text={copy?.title ?? "Find a local groomer for your pet."} emphasis={copy?.emphasis ?? "for your pet."} className="text-brand-secondary italic" />
            </h1>
            <p className="text-lg md:text-xl text-text-muted">
              {copy?.intro ?? "Compare pet groomers across Washington and Oregon by location and services."}
            </p>
          </div>
        </div>
      </section>

      <WaveDivider variant="gentle" fromColor="#FDF8F0" toColor="#FFFFFF" />

      {/* Story + Stats */}
      <section className="py-20 md:py-28 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="flex flex-col md:flex-row items-center gap-12 md:gap-20"
          >
            <div className="w-full md:w-2/5 flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-brand-accent/20 rounded-full blur-3xl -z-10" />
                <MauiMascot src={section("story").imageSrc || "/maui-assets/08-maui-playing-ball.png?v=maui-20260904-alpha1"} alt={section("story").imageAlt} size={320} priority />
              </div>
            </div>

            <div className="w-full md:w-3/5">
              <h2 className="font-heading text-3xl md:text-4xl font-bold mb-6 text-brand-primary">
                {section("story").heading ?? "A directory for local grooming"}
              </h2>
              <p className="text-text-muted text-lg leading-relaxed mb-4">
                {section("story").intro ?? "GroomLocal puts local groomers in one place so you can see what they offer and how to contact them."}
              </p>
              <p className="text-text-muted text-lg leading-relaxed mb-8">
                {fillMarketingCounts(section("story-details").intro ?? "Today, GroomLocal lists over {groomerCount} groomers across Washington and Oregon. Listings show services and contact details when available.",{groomerCount:metrics.totalGroomers.toLocaleString()})}
              </p>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="font-heading text-3xl md:text-4xl font-bold text-brand-primary">
                    {metrics.totalGroomers.toLocaleString()}+
                  </p>
                  <p className="text-sm text-text-muted">Groomers Listed</p>
                </div>
                <div className="text-center">
                  <p className="font-heading text-3xl md:text-4xl font-bold text-brand-primary">
                    {metrics.citiesCovered.toLocaleString()}
                  </p>
                  <p className="text-sm text-text-muted">Cities Covered</p>
                </div>
                <div className="text-center">
                  <p className="font-heading text-3xl md:text-4xl font-bold text-brand-primary">
                    {metrics.statesCovered}
                  </p>
                  <p className="text-sm text-text-muted">States</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider variant="asymmetric" fromColor="#FFFFFF" toColor="#FDF8F0" />

      <section id="who-runs-groomlocal" className="bg-bg py-16 md:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">Who runs GroomLocal</h2>
          <p className="text-text-muted text-lg leading-relaxed mb-8">
            Camren McMath runs GroomLocal and writes about grooming services, prices, and local salons.
          </p>
          <h3 className="font-heading text-xl font-bold mb-3">How listings work</h3>
          <ul className="list-disc pl-5 space-y-2 text-text-muted leading-relaxed">
            <li>Listings use public business information and details supplied by owners.</li>
            <li>The Owner Confirmed badge means the owner claimed the listing and manages its details. We do not inspect salons or check credentials for this badge.</li>
            <li>GroomLocal labels paid placements Sponsored. Sponsorship does not change the order of the regular list.</li>
            <li><Link href="/contact" className="underline underline-offset-2 hover:text-brand-primary">Tell us about an error in a listing</Link>.</li>
          </ul>
        </div>
      </section>

      {/* Values - Bento Grid */}
      <section className="py-20 md:py-28 bg-bg relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-accent mb-2">
              {section("values").eyebrow ?? "What We Believe"}
            </p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-brand-primary">
              {section("values").heading ?? "Our Values"}
            </h2>
          </div>

          <div
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {/* Large card - spans 2 rows */}
            <div className="md:row-span-2 bg-white rounded-2xl border border-border p-8 flex flex-col">
              <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-brand-secondary/15 text-brand-secondary mb-6">
                <Heart weight="fill" className="w-7 h-7" />
              </div>
              <h3 className="font-heading text-2xl font-bold text-brand-primary mb-3">{section("pets-first").heading ?? "Pets First"}</h3>
              <p className="text-text-muted leading-relaxed flex-1">
                {section("pets-first").intro ?? "See which services and specialties a groomer lists, then ask the groomer about your pet’s needs."}
              </p>
            </div>

            {/* Transparency */}
            <div className="bg-white rounded-2xl border border-border p-6">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-brand-accent/10 text-brand-accent mb-4">
                <Star weight="fill" className="w-6 h-6" />
              </div>
              <h3 className="font-heading text-lg font-bold text-brand-primary mb-2">{section("transparency").heading ?? "Transparency"}</h3>
              <p className="text-sm text-text-muted leading-relaxed">
                {section("transparency").intro ?? "Owner Confirmed means the owner manages the listing. We label paid placements Sponsored."}
              </p>
            </div>

            {/* Free Forever - teal bg */}
            <div className="paws bg-brand-accent text-brand-primary rounded-2xl p-6">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-white/30 mb-4">
                <Leaf weight="fill" className="w-6 h-6" />
              </div>
              <h3 className="font-heading text-lg font-bold mb-2">{section("free-forever").heading ?? "Free Forever"}</h3>
              <p className="text-sm text-brand-primary/85 leading-relaxed">
                {section("free-forever").intro ?? "Searching for a groomer should never cost a thing. Our directory is free for pet parents, always."}
              </p>
            </div>

            {/* Community - cream bg */}
            <div className="paws-teal md:col-span-2 bg-brand-secondary/10 rounded-2xl p-6">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-brand-primary/10 text-brand-primary mb-4">
                <Users weight="fill" className="w-6 h-6" />
              </div>
              <h3 className="font-heading text-lg font-bold text-brand-primary mb-2">{section("community").heading ?? "Community"}</h3>
              <p className="text-sm text-text-muted leading-relaxed">
                {section("community").intro ?? "We support local PNW businesses and connect them with loving pet parents. Every groomer in our directory is part of the family."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider variant="gentle" fromColor="#FDF8F0" toColor="#FFFFFF" />

      {/* Meet Maui */}
      <section className="py-20 md:py-28 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="flex flex-col md:flex-row items-center gap-12 md:gap-20"
          >
            <div className="w-full md:w-1/2">
              <p className="text-xs font-semibold uppercase tracking-widest text-brand-accent mb-3">
                {section("maui").eyebrow ?? "Our Mascot"}
              </p>
              <h2 className="font-heading text-3xl md:text-4xl font-bold mb-6">
                <MarketingHeading text={section("maui").heading ?? "Meet Maui"} emphasis={section("maui").emphasis ?? "Maui"} className="text-brand-accent" />
              </h2>
              <p className="text-text-muted text-lg mb-6 leading-relaxed">
                {section("maui").intro ?? "Maui is our small, fluffy, and endlessly enthusiastic Chief Grooming Officer! With his signature red bandana and happy tail wags, he's here to guide you through finding the best grooming services for your pets."}
              </p>
              <p className="text-text-muted text-lg leading-relaxed">
                {section("maui-details").intro ?? "Maui is our mascot. Look for him in the directory and grooming guides."}
              </p>
            </div>

            <div className="w-full md:w-1/2 flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-brand-secondary/20 rounded-full blur-3xl -z-10" />
                <MauiMascot src={section("maui").imageSrc || "/maui-assets/05-maui-sitting-pretty.png?v=maui-20260904-alpha1"} alt={section("maui").imageAlt} size={320} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider variant="footer" fromColor="#FFFFFF" toColor="#4ECDC4" />
    </div>
  );
}
