import { type ReactNode } from 'react';
import { Toaster } from '@/components/ui/toaster';
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground">JobPilot</h1>
          <p className="text-text-secondary mt-2">AI-Powered Job Application Command Center</p>
        </div>
        {children}
      </div>
      <Toaster />
    </div>
  );
}