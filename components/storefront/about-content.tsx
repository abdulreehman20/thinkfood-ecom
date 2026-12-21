import {
  type AboutSection,
  aboutIntro,
  aboutSections,
} from "@/lib/content/about";
import { cn } from "@/lib/utils";

type AboutContentProps = {
  className?: string;
  sections?: AboutSection[];
  intro?: string;
};

export function AboutContent({
  className,
  sections = aboutSections,
  intro = aboutIntro,
}: AboutContentProps) {
  return (
    <article
      className={cn(
        "mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8",
        className,
      )}
    >
      <p className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
        {intro}
      </p>

      {sections.map((section) => (
        <section key={section.id} aria-labelledby={`about-${section.id}`}>
          <h2
            id={`about-${section.id}`}
            className="font-heading text-xl font-extrabold uppercase tracking-tight sm:text-2xl"
          >
            {section.title}
          </h2>
          <div className="mt-3 flex flex-col gap-3 text-base leading-relaxed text-foreground/90">
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
            {section.bullets ? (
              <ul className="list-disc space-y-1.5 pl-5">
                {section.bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      ))}
    </article>
  );
}
