'use client';

import { useState } from 'react';

export function Tabs({ items = [], value, onChange, defaultValue, className = '' }) {
  const [internalValue, setInternalValue] = useState(defaultValue ?? items[0]?.value);
  const activeValue = value !== undefined ? value : internalValue;

  const handleSelect = (val) => {
    if (value === undefined) setInternalValue(val);
    onChange?.(val);
  };

  const activeItem = items.find((item) => item.value === activeValue);

  return (
    <div className={className}>
      <div
        role="tablist"
        className="flex gap-1 overflow-x-auto border-b border-border pb-px"
      >
        {items.map((item) => {
          const isActive = item.value === activeValue;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelect(item.value)}
              className={`min-h-[44px] shrink-0 border-b-2 px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {activeItem?.content && <div className="pt-4">{activeItem.content}</div>}
    </div>
  );
}
