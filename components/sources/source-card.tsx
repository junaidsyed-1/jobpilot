'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { RefreshCw, Trash2 } from 'lucide-react';
import type { JobSourceType } from '@/types/database';

interface SourceCardProps {
  id: string;
  sourceName: string;
  sourceType: JobSourceType;
  isActive: boolean;
  lastScrapedAt: string | null;
  isManual?: boolean;
  syncing?: boolean;
  onToggle?: (isActive: boolean) => void;
  onDelete?: () => void;
  onSync?: () => void;
}

export function SourceCard({
  id,
  sourceName,
  sourceType,
  isActive,
  lastScrapedAt,
  isManual = false,
  syncing = false,
  onToggle,
  onDelete,
  onSync,
}: SourceCardProps) {
  const { toast } = useToast();
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleToggle = async (checked: boolean) => {
    setIsToggling(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('You must be signed in to update sources');

      const { error } = await supabase
        .from('job_sources')
        .update({ is_active: checked })
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        toast({
          title: 'Error',
          description: error.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Success',
          description: `Source ${checked ? 'enabled' : 'disabled'}`,
        });
        onToggle?.(checked);
      }
    } catch (err) {
      console.error('Failed to update source:', err);
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Failed to update source',
        variant: 'destructive',
      });
    } finally {
      setIsToggling(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this source?')) return;

    setIsDeleting(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('You must be signed in to delete sources');

      const { error } = await supabase
        .from('job_sources')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        toast({
          title: 'Error',
          description: error.message,
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Success',
          description: 'Source deleted',
        });
        onDelete?.();
      }
    } catch (err) {
      console.error('Failed to delete source:', err);
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Failed to delete source',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const formatLastSynced = (dateStr: string | null) => {
    if (!dateStr) return 'Never synced';
    const date = new Date(dateStr);
    return `Last synced ${date.toLocaleDateString()} at ${date.toLocaleTimeString()}`;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base">{sourceName}</CardTitle>
            <CardDescription className="capitalize">{sourceType.replace('_', ' ')}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {isActive && <span className="w-2 h-2 rounded-full bg-green-500" title="Active" />}
            <Switch
              checked={isActive}
              onCheckedChange={handleToggle}
              disabled={isToggling}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {formatLastSynced(lastScrapedAt)}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onSync}
              disabled={isManual || syncing}
              className="gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Sync'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              disabled={isDeleting}
              className="gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
