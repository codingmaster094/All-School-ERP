'use client';

import { Button } from '@/components/ui/Button';

export default function GlobalError({ reset }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <h1 className="text-2xl font-bold text-foreground">Something went wrong</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        An unexpected error occurred. Please try again or contact support if the issue persists.
      </p>
      <div className="mt-6">
        <Button onClick={() => reset?.()}>Try again</Button>
      </div>
    </div>
  );
}
