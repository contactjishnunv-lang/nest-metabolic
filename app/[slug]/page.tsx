import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { notFound } from "next/navigation";
import { footerPages } from "@/lib/footer-content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return Object.keys(footerPages).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = footerPages[(await params).slug];
  return page ? { title: page.title, description: page.description } : {};
}

export default async function FooterContentPage({ params }: Props) {
  const page = footerPages[(await params).slug];
  if (!page) notFound();
  return <>
    <section className="section-shell page-hero footer-page-hero">
      <p className="eyebrow">{page.eyebrow}</p><h1>{page.title}</h1><p className="lede">{page.description}</p>
      {page.notice && <div className="footer-page-notice">{page.notice}</div>}
    </section>
    <section className="section footer-page-body"><div className="section-shell footer-page-grid">
      {page.sections.map((section, index) => <article className="footer-page-card" key={section.title}>
        <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><CheckCircle2 aria-hidden="true" />
        <h2>{section.title}</h2><p>{section.body}</p>
      </article>)}
    </div></section>
    {page.action && <section className="section-shell footer-page-action"><div><p className="eyebrow">Continue exploring</p><h2>Take the next considered step.</h2></div>
      <Link className="button primary" href={page.action.href}>{page.action.label} <ArrowRight size={17} /></Link>
    </section>}
  </>;
}
