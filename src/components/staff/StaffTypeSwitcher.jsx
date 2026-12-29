'use client';

import { Select } from '@/components/ui';
import { useStaffType } from './StaffTypeContext';

export function StaffTypeSwitcher() {
  const { staffType, setStaffType } = useStaffType();

  return (
    <div className="w-full sm:max-w-xs">
      <Select
        label="Demo Staff Type"
        value={staffType}
        onChange={(e) => setStaffType(e.target.value)}
        options={[
          { value: 'accountant', label: 'Accountant (Fee Collection)' },
          { value: 'librarian', label: 'Librarian (Issue / Return)' },
          { value: 'receptionist', label: 'Receptionist (Enquiries)' },
          { value: 'transport', label: 'Transport (Routes & Buses)' },
        ]}
      />
    </div>
  );
}
