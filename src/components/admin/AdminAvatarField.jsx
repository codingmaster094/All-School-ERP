'use client';

import { useState } from 'react';
import { Upload } from 'lucide-react';
import { useToast } from '@/components/ui';

export function AdminAvatarField({ value, onChange }) {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    setUploading(true);
    try {
      const res = await fetch('/api/files/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: data.error || 'Upload failed', variant: 'error' });
      } else {
        onChange(`/api/files/serve?pathname=${encodeURIComponent(data.pathname)}`);
        toast({ title: 'Photo uploaded', variant: 'success' });
      }
    } catch {
      toast({ title: 'Upload failed', variant: 'error' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-foreground">
        Profile Photo (Optional)
      </label>
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={value || '/images/default-avatar.svg'}
          alt="Preview"
          className="h-11 w-11 shrink-0 rounded-full border border-border object-cover"
        />
        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface-muted px-3.5 py-2 text-sm font-medium text-foreground hover:bg-border">
          <Upload className="h-4 w-4" />
          <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png"
            onChange={handleFile}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}
