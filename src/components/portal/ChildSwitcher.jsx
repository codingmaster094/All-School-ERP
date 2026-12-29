'use client';

import { Select } from '@/components/ui';
import { PARENT_CHILDREN } from '@/services/portalService';

export function ChildSwitcher({ value, onChange }) {
  return (
    <div className="w-full sm:max-w-xs">
      <Select
        label="Selected Child"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        options={PARENT_CHILDREN.map((child) => ({
          value: child.id,
          label: `${child.name} (${child.className})`,
        }))}
      />
    </div>
  );
}
