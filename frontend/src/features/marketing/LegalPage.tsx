import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 md:px-6 md:py-16">
      <h1 className="text-h1">{title}</h1>
      <p className="mt-2 text-body-sm text-muted-foreground">Last updated {updated}</p>
      <div className="mt-8 space-y-6 [&_h2]:text-h3 [&_h2]:mt-8 [&_p]:text-muted-foreground [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:text-muted-foreground [&_li]:mt-1">
        {children}
      </div>
    </article>
  );
}
