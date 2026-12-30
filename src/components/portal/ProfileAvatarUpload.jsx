'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, User } from 'lucide-react';
import { Button, useToast } from '@/components/ui';

export function ProfileAvatarUpload() {
  const { toast } = useToast();
  const inputRef = useRef(null);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.avatarUrl) setAvatarUrl(data.avatarUrl);
      })
      .catch(() => {});
  }, []);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    try {
      const res = await fetch('/api/profile/avatar', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: data.error || 'Upload failed', variant: 'error' });
      } else {
        setAvatarUrl(data.avatarUrl);
        toast({ title: 'Profile photo updated', variant: 'success' });
      }
    } catch {
      toast({ title: 'Upload failed', variant: 'error' });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-primary-soft text-primary">
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt="Profile avatar" className="h-full w-full object-cover" />
        ) : (
          <User className="h-7 w-7" />
        )}
      </div>
      <div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png"
          onChange={handleFileChange}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          loading={uploading}
          onClick={() => inputRef.current?.click()}
        >
          <Camera className="h-4 w-4" />
          Change Photo
        </Button>
        <p className="mt-1 text-xs text-muted-foreground">JPG or PNG, max 2 MB</p>
      </div>
    </div>
  );
}
