import type { ContentBlock, LegalDocument } from "@/lib/content/legal";
import { cn } from "@/lib/utils";

type LegalProseProps = {
  document: LegalDocument;
  className?: string;
};

function Block({ block }: { block: ContentBlock }) {
  switch (block.type) {
    case "meta":
      return (
        <p className="text-sm font-medium text-muted-foreground">
          {block.text}
        </p>
      );
    case "paragraph":
      return (
        <p className="text-base leading-relaxed text-foreground/90">
          {block.text}
        </p>
      );
    case "heading":
      if (block.level === 2) {
        return (
          <h2 className="mt-2 font-heading text-xl font-extrabold uppercase tracking-tight sm:text-2xl">
            {block.text}
          </h2>
        );
      }
      return (
        <h3 className="font-heading text-base font-bold uppercase tracking-wide">
          {block.text}
        </h3>
      );
    case "list":
      return (
        <ul className="list-disc space-y-1.5 pl-5 text-base leading-relaxed text-foreground/90">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    default: {
      const _exhaustive: never = block;
      return _exhaustive;
    }
  }
}

export function LegalProse({ document, className }: LegalProseProps) {
  return (
    <article
      className={cn(
        "mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-12 sm:px-6 sm:py-16 lg:px-8",
        className,
      )}
    >
      <h2 className="sr-only">{document.title}</h2>
      {document.blocks.map((block, index) => (
        <Block key={`${block.type}-${index}`} block={block} />
      ))}
    </article>
  );
}
