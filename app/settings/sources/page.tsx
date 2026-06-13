'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Header } from '@/components/dashboard/header';
import { ManualImportForm } from '@/components/sources/manual-import-form';
import { SourceCard } from '@/components/sources/source-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Briefcase, ChevronDown, ChevronUp, Link2, Linkedin } from 'lucide-react';
import type { JobSource, JobSourceType } from '@/types/database';

export default function SourcesPage() {
  const { toast } = useToast();
  const [sources, setSources] = useState<JobSource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [syncingIds, setSyncingIds] = useState<Set<string>>(new Set());
  const [showGreenhouseForm, setShowGreenhouseForm] = useState(false);
  const [showLeverForm, setShowLeverForm] = useState(false);
  const [greenhouseData, setGreenhouseData] = useState({ boardToken: '', name: '' });
  const [leverData, setLeverData] = useState({ boardName: '', name: '' });
  const [isAddingGreenhouse, setIsAddingGreenhouse] = useState(false);
  const [isAddingLever, setIsAddingLever] = useState(false);

  const fetchSources = async () => {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('job_sources')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;
      setSources(data || []);
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to load sources',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSources();
  }, []);

  const handleAddGreenhouse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!greenhouseData.boardToken.trim() || !greenhouseData.name.trim()) {
      toast({ title: 'Error', description: 'Please fill in all fields', variant: 'destructive' });
      return;
    }
    setIsAddingGreenhouse(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from('job_sources').insert({
        user_id: user.id,
        source_type: 'greenhouse' as JobSourceType,
        source_name: greenhouseData.name,
        source_url: `https://boards.greenhouse.io/${greenhouseData.boardToken}`,
        is_active: true,
        last_scraped_at: new Date().toISOString(),
      });

      if (error) throw error;
      toast({ title: 'Success', description: `Added ${greenhouseData.name} as a source` });
      setGreenhouseData({ boardToken: '', name: '' });
      setShowGreenhouseForm(false);
      fetchSources();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Failed to add source', variant: 'destructive' });
    }
    setIsAddingGreenhouse(false);
  };

  const handleAddLever = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leverData.boardName.trim() || !leverData.name.trim()) {
      toast({ title: 'Error', description: 'Please fill in all fields', variant: 'destructive' });
      return;
    }
    setIsAddingLever(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from('job_sources').insert({
        user_id: user.id,
        source_type: 'lever' as JobSourceType,
        source_name: leverData.name,
        source_url: `https://careers.lever.co/${leverData.boardName}`,
        is_active: true,
        last_scraped_at: new Date().toISOString(),
      });

      if (error) throw error;
      toast({ title: 'Success', description: `Added ${leverData.name} as a source` });
      setLeverData({ boardName: '', name: '' });
      setShowLeverForm(false);
      fetchSources();
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Failed to add source', variant: 'destructive' });
    }
    setIsAddingLever(false);
  };

  const handleDeleteSource = (id: string) => {
    setSources((prev) => prev.filter((s) => s.id !== id));
  };

  const handleToggleSource = (id: string, isActive: boolean) => {
    setSources((prev) =>
      prev.map((s) => (s.id === id ? { ...s, is_active: isActive } : s))
    );
  };

  const handleSync = async (source: JobSource) => {
    setSyncingIds((prev) => new Set(prev).add(source.id));
    toast({ title: 'Info', description: `Syncing ${source.source_name}...` });
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setSyncingIds((prev) => {
      const next = new Set(prev);
      next.delete(source.id);
      return next;
    });
    toast({ title: 'Success', description: `${source.source_name} synced` });
    fetchSources();
  };

  return (
    <div>
      <Header title="Job Sources" description="Manage your job sources and import jobs" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link2 className="w-4 h-4" />
                  Connected Sources
                </CardTitle>
                <CardDescription>Your active job sources</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <p className="text-center py-4 text-muted-foreground">Loading...</p>
                ) : sources.filter((s) => s.is_active).length > 0 ? (
                  <div className="space-y-4">
                    {sources
                      .filter((s) => s.is_active)
                      .map((source) => (
                        <SourceCard
                          key={source.id}
                          id={source.id}
                          sourceName={source.source_name}
                          sourceType={source.source_type}
                          isActive={source.is_active}
                          lastScrapedAt={source.last_scraped_at}
                          isManual={source.source_type === 'other'}
                          syncing={syncingIds.has(source.id)}
                          onToggle={(isActive) => handleToggleSource(source.id, isActive)}
                          onDelete={() => handleDeleteSource(source.id)}
                          onSync={() => handleSync(source)}
                        />
                      ))}
                  </div>
                ) : (
                  <p className="text-center py-4 text-muted-foreground">
                    No sources connected yet
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  Add New Source
                </CardTitle>
                <CardDescription>Connect a job board to import jobs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  variant="outline"
                  className="w-full justify-between"
                  onClick={() => setShowGreenhouseForm(!showGreenhouseForm)}
                >
                  <span className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    Greenhouse
                  </span>
                  {showGreenhouseForm ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </Button>
                {showGreenhouseForm && (
                  <form onSubmit={handleAddGreenhouse} className="space-y-4 p-4 border rounded-lg">
                    <div className="space-y-2">
                      <Label htmlFor="greenhouse-name">Company Name</Label>
                      <Input
                        id="greenhouse-name"
                        placeholder="e.g., Stripe"
                        value={greenhouseData.name}
                        onChange={(e) =>
                          setGreenhouseData({ ...greenhouseData, name: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="greenhouse-token">Board Token</Label>
                      <Input
                        id="greenhouse-token"
                        placeholder="e.g., stripe"
                        value={greenhouseData.boardToken}
                        onChange={(e) =>
                          setGreenhouseData({ ...greenhouseData, boardToken: e.target.value })
                        }
                      />
                      <p className="text-xs text-muted-foreground">
                        Found in your Greenhouse board URL: company.greenhouse.io/{'{token}'}
                      </p>
                    </div>
                    <Button type="submit" disabled={isAddingGreenhouse}>
                      {isAddingGreenhouse ? 'Adding...' : 'Add Source'}
                    </Button>
                  </form>
                )}

                <Button
                  variant="outline"
                  className="w-full justify-between"
                  onClick={() => setShowLeverForm(!showLeverForm)}
                >
                  <span className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    Lever
                  </span>
                  {showLeverForm ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </Button>
                {showLeverForm && (
                  <form onSubmit={handleAddLever} className="space-y-4 p-4 border rounded-lg">
                    <div className="space-y-2">
                      <Label htmlFor="lever-name">Company Name</Label>
                      <Input
                        id="lever-name"
                        placeholder="e.g., Vercel"
                        value={leverData.name}
                        onChange={(e) =>
                          setLeverData({ ...leverData, name: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lever-board">Board Name</Label>
                      <Input
                        id="lever-board"
                        placeholder="e.g., vercel"
                        value={leverData.boardName}
                        onChange={(e) =>
                          setLeverData({ ...leverData, boardName: e.target.value })
                        }
                      />
                      <p className="text-xs text-muted-foreground">
                        Found in your Lever board URL: company.com/careers?lever-board={'{boardName}'}
                      </p>
                    </div>
                    <Button type="submit" disabled={isAddingLever}>
                      {isAddingLever ? 'Adding...' : 'Add Source'}
                    </Button>
                  </form>
                )}

                <Card className="bg-muted/50">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Linkedin className="w-5 h-5 text-muted-foreground" />
                      <div className="flex-1">
                        <p className="font-medium">LinkedIn</p>
                        <p className="text-sm text-muted-foreground">Coming soon</p>
                      </div>
                      <Button variant="secondary" size="sm" disabled>
                        Connect
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </div>

          <ManualImportForm onSuccess={fetchSources} />
        </div>
      </div>
    </div>
  );
}
