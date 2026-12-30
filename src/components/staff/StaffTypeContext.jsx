'use client';

import { createContext, useContext, useEffect, useState } from 'react';

const StaffTypeContext = createContext({
  staffType: 'accountant',
  setStaffType: () => {},
});

export function StaffTypeProvider({ children }) {
  const [staffType, setStaffType] = useState('accountant');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.staffType) {
          setStaffType(data.staffType);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <StaffTypeContext.Provider value={{ staffType, setStaffType }}>
      {children}
    </StaffTypeContext.Provider>
  );
}

export function useStaffType() {
  return useContext(StaffTypeContext);
}
