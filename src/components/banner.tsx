import { Info } from 'lucide-react';

export function Banner() {
  return (
    <div className="bg-primary/10 text-primary-foreground/80 p-3 text-center text-sm flex items-center justify-center gap-2 border-b border-primary/20">
      <Info className="h-4 w-4 shrink-0" />
      <span className="font-medium">
        This is a demo application. Document uploads and chat responses are simulated.
      </span>
    </div>
  );
}
