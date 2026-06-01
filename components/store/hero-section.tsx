import Image from "next/image";
import Link from "next/link";

import { FadeIn } from "@/components/store/motion";
import { buttonVariants } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-background">
      <div className="absolute inset-0">
        <Image
          alt="Folded handcrafted Kosa silk saree textile"
          className="object-cover object-center opacity-34"
          fill
          priority
          sizes="100vw"
          src="/images/kosa-hero.png"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#faf6ef_0%,rgba(250,246,239,.94)_37%,rgba(250,246,239,.55)_72%,rgba(250,246,239,.28)_100%)]" />
      </div>
      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-7xl items-center px-5 py-16 sm:px-8 lg:px-12">
        <div className="max-w-3xl">
          <FadeIn>
            <p className="text-sm font-medium uppercase tracking-[0.28em] text-primary">
              Authentic handcrafted Kosa silk
            </p>
          </FadeIn>
          <FadeIn delay={0.08}>
            <h1 className="mt-5 font-heading text-6xl leading-[0.95] text-foreground sm:text-7xl lg:text-8xl">
              Kosa Ki Kala
            </h1>
          </FadeIn>
          <FadeIn delay={0.16}>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
              A premium boutique for timeless Kosa silk sarees, shaped with
              heritage craft, graceful detail, and a modern shopping experience.
            </p>
          </FadeIn>
          <FadeIn delay={0.24}>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link className={buttonVariants({ size: "lg" })} href="/sarees">
                Explore Sarees
              </Link>
              <Link
                className={buttonVariants({ size: "lg", variant: "outline" })}
                href="/sarees"
              >
                View Featured Collection
              </Link>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
