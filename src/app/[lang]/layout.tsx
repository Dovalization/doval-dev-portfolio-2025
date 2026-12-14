import type React from "react";
import type { Metadata } from "next";
import "../globals.css";
import { Header } from "@/components/header";
import { getContent, LocaleSchema } from "@/lib/content";

const metadataMap = {
  en: {
    title: "doval.dev - Senior Full-Stack Product Engineer",
    description:
      "Senior full-stack product engineer with a master's in design. Interfaces that make complex systems understandable and easy to use.",
  },
  pt: {
    title: "doval.dev - Senior Full-Stack Product Engineer",
    description:
      "Senior Full-Stack Product Engineer com mestrado em design. Interfaces que tornam sistemas complexos compreensíveis e fáceis de usar.",
  },
};

export async function generateStaticParams() {
  return [{ lang: "en" }, { lang: "pt" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = LocaleSchema.parse(lang);
  const metadata = metadataMap[locale];

  return {
    title: metadata.title,
    description: metadata.description,
    generator: "Next.js",
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}>) {
  const { lang } = await params;
  const locale = LocaleSchema.parse(lang);
  const dict = await getContent(locale);

  return (
    <>
      <Header data={dict.navigation} />
      <main>{children}</main>
    </>
  );
}
