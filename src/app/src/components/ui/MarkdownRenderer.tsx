import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

interface MarkdownRendererProps {
  children: string;
  className?: string;
}

export function MarkdownRenderer({ children, className }: MarkdownRendererProps) {
  return (
    <div className={cn("w-full text-left", className)}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Стилизуем каждый элемент отдельно, чтобы Tailwind v4 точно их увидел
          h2: ({ ...props }) => (
            <h2 className="text-2xl font-bold text-foreground mt-8 mb-4 border-b border-border pb-2" {...props} />
          ),
          h3: ({ ...props }) => (
            <h3 className="text-xl font-semibold text-foreground mt-6 mb-2" {...props} />
          ),
          p: ({ ...props }) => (
            <p className="text-muted-foreground leading-relaxed mb-4" {...props} />
          ),
          ul: ({ ...props }) => (
            <ul className="list-disc pl-6 space-y-2 mb-4" {...props} />
          ),
          ol: ({ ...props }) => (
            <ol className="list-decimal pl-6 space-y-2 mb-4" {...props} />
          ),
          li: ({ ...props }) => (
            <li className="text-muted-foreground" {...props} />
          ),
          strong: ({ ...props }) => (
            <strong className="font-bold text-foreground" {...props} />
          ),
        }}
      >
        {children}
      </Markdown>
    </div>
  );
}