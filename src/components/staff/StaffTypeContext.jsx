'use client';

import { createContext, useContext, useState } from 'react';

const StaffTypeContext = createContext({
  staffType: 'accountant',
  setStaffType: () => {},
});

export function StaffTypeProvider({ children }) {
  const [staffType, setStaffType] = useState('accountant');

  return (
    <StaffTypeContext.Provider value={{ staffType, setStaffType }}>
      {children}
    </StaffTypeContext.Provider>
  );
}

export function useStaffType() {
  return useContext(StaffTypeContext);
}
