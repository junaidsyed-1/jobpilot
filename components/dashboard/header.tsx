'use client';
import { Bell, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface HeaderProps { title: string; description?: string; actions?: React.ReactNode; }

export function Header({ title, description, actions }: HeaderProps) {
  return (
    <header className="h-16 border-b border-border bg-background px-6 flex items-center justify-between">
      <div><h1 className="text-lg font-semibold text-foreground">{title}</h1>{description && <p className="text-sm text-text-secondary">{description}</p>}</div>
      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <Input placeholder="Search..." className="w-64 pl-9 bg-background-secondary border-border" />
        </div>
        {actions}
        <Button variant="ghost" size="icon"><Bell className="w-4 h-4" /></Button>
      </div>
    </header>
  );
}