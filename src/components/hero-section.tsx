"use client";
import { cn } from "@/lib/utils";
import { useInViewAnimation } from "@/lib/hooks/useInViewAnimation";
import ParticleBackground from "@/components/particle-background";
import ButtonLink from "@/components/button-link";
import { ChevronsDown } from "react-feather";
import { HeroData } from "@/app/types";

export default function HeroSection({ data: hero }: { data: HeroData }) {
  const { ref: heroRef, isInView: isHeroVisible } = useInViewAnimation({
    threshold: 0.1, // Trigger when 10% of hero section is visible
    rootMargin: "-50px 0px", // Add small buffer to avoid flickering
    triggerOnce: false, // Keep original behavior of re-triggering
  });

  return (
    <div
      className={cn(
        "after:from-dark-primary relative ease-in-out after:pointer-events-none after:absolute after:right-0 after:bottom-0 after:left-0 after:h-40 after:bg-gradient-to-t after:to-transparent",
      )}
      ref={heroRef}
    >
      <section className="container mx-auto flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center gap-6 overflow-hidden px-4 py-8 text-center sm:gap-8 sm:px-6">
        <ParticleBackground isVisible={isHeroVisible} />
        <h1 className="leading-tight font-black text-shadow-black text-shadow-sm">
          <span className="block text-3xl sm:text-4xl sm:whitespace-nowrap md:text-5xl lg:text-6xl xl:text-7xl">
            {hero.headingTop}
          </span>
          <span className="text-orange-secondary inline-block max-w-full text-2xl leading-tight sm:max-w-[90%] sm:text-3xl md:max-w-[85%] md:text-4xl lg:max-w-[80%] lg:text-5xl xl:text-6xl">
            {hero.headingAccent}
          </span>
        </h1>
        <p className="text-light-primary mx-auto max-w-full px-4 text-base leading-relaxed font-semibold text-shadow-black text-shadow-sm sm:max-w-prose sm:px-0 sm:text-lg md:text-xl">
          {hero.subheading}
        </p>

        {/* Call to Action Buttons */}
        <div className="flex flex-wrap justify-center gap-4">
          {hero.ctas.map((cta, idx) => (
            <ButtonLink
              key={idx}
              href={cta.href}
              variant={cta.primary ? "primary" : "secondary"}
            >
              {cta.label}
            </ButtonLink>
          ))}
        </div>
      </section>
      <ChevronsDown
        className="text-light-primary absolute bottom-12 left-1/2 z-10 -translate-x-1/2 transform animate-bounce"
        size={32}
      />
    </div>
  );
}
