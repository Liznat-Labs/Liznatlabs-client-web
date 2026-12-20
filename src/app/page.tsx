import type { Metadata } from "next";
import { home } from "@/content/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { zynkWorksLd, zynkworksHrLd } from "@/lib/seo";
import { CTABand, MarqueeStrip, WhyUs } from "@/components/sections/shared";
import { About, Capabilities, Ecosystem, Practices, Process } from "@/components/sections/home";
import { LiveBuild } from "@/components/sections/LiveBuild";
import { Journey } from "@/components/sections/Journey";
import { ZynkWorks } from "@/components/sections/ZynkWorks";

export const metadata: Metadata = {
  title: { absolute: "Liznat Labs — AI Development & IT Solutions in Bengaluru" },
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={[zynkWorksLd, zynkworksHrLd]} />
      <Journey />
      <About />
      <MarqueeStrip />
      <Practices />
      <Capabilities />
      <LiveBuild />
      <Process />
      <ZynkWorks />
      <Ecosystem />
      <WhyUs {...home.whyUs} />
      <CTABand />
    </>
  );
}
