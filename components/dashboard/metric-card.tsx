import { type LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';

interface MetricCardProps { title: string; value: number; icon: LucideIcon; description?: string; trend?: string; }

export function MetricCard({ title, value, icon: Icon, description, trend }: MetricCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-text-secondary">{title}</p>
            <p className="text-3xl font-bold text-foreground mt-1">{value}</p>
            {description && <p className="text-xs text-muted mt-1">{description}</p>}
            {trend && <p className={cn('text-xs mt-1', trend.includes('+') ? 'text-success' : 'text-error')}>{trend}</p>}
          </div>
          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center"><Icon className="w-5 h-5 text-accent" /></div>
        </div>
      </CardContent>
    </Card>
  );
}