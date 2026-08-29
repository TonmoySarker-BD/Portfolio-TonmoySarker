type SectionHeadingProps = {
  title: string;
  subtitle?: string;
  align?: "left" | "center" | "right";
};

export function SectionHeading({ title, subtitle, align = "center" }: SectionHeadingProps) {
  const alignments = {
    left: "text-left items-start",
    center: "text-center items-center mx-auto",
    right: "text-right items-end ml-auto",
  };

  return (
    <div className={`flex flex-col gap-3 max-w-2xl ${alignments[align]}`}>
      <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground relative inline-block">
        {title}
        <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-primary rounded-full"></span>
      </h2>
      {subtitle && (
        <p className="text-lg text-muted-foreground mt-2">
          {subtitle}
        </p>
      )}
    </div>
  );
}
