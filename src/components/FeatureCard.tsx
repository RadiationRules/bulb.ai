import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface FeatureCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  gradient?: string;
  className?: string;
}

export const FeatureCard = ({ title, description, icon: Icon, className }: FeatureCardProps) => {
  return (
    <Card
      className={cn(
        "group relative h-full overflow-hidden border border-border/60 p-5 sm:p-6 lg:p-8",
        "bg-gradient-to-br from-card to-card/80 backdrop-blur-sm",
        "transition-all duration-300 ease-out hover:-translate-y-1 hover:border-bulb-glow/40 hover:shadow-lg",
        className,
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-tech-blue/5 to-tech-purple/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-full bg-gradient-to-br from-bulb-glow/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative z-10">
        <div className="mb-5 inline-flex rounded-2xl border border-border/60 bg-gradient-to-br from-tech-blue/20 to-bulb-glow/20 p-3 transition-all duration-300 group-hover:scale-105 group-hover:border-bulb-glow/40 sm:p-4">
          <Icon className="h-7 w-7 text-bulb-glow sm:h-8 sm:w-8" aria-hidden="true" />
        </div>
        <h3 className="mb-3 break-words text-xl font-bold text-foreground transition-colors group-hover:text-bulb-glow">{title}</h3>
        <p className="break-words leading-relaxed text-muted-foreground">{description}</p>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-bulb-glow/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </Card>
  );
};
