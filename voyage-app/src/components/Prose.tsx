import type { ReactNode } from "react";
export const Prose = ({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) => (
  <article className="wrap grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.7fr] lg:gap-20"><header><h1 className="t-h1">{title}</h1>{lead && <p className="lead mt-5 max-w-[40ch] text-mute-deep">{lead}</p>}</header>
    <div className="max-w-[44rem] text-[1.08rem] leading-[1.7] [&_a]:underline [&_a]:decoration-gold [&_a]:underline-offset-4 [&_h2]:mb-3 [&_h2]:mt-10 [&_h2]:text-[1.9rem] [&_h2:first-child]:mt-0 [&_li]:mt-2 [&_p+p]:mt-4 [&_ul]:list-disc [&_ul]:pl-5">{children}</div></article>);
