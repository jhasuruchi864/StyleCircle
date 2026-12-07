import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';

export default function FeedShellPage() {
  return (
    <AppShell>
      <div className="space-y-5">
        <Card>
          <Badge tone="champagne">Phase 2 Navigation Shell</Badge>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-charcoal">
            STYLECIRCLE Social Feed
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-charcoal/75">
            The responsive Desktop, Tablet, and Mobile navigation shell and
            shared Ivory / Dusty Rose / Charcoal design system are active. Full
            Home Feed, Explore masonry, and Create Post modules will be built in
            Phase 4.
          </p>
        </Card>
      </div>
    </AppShell>
  );
}
