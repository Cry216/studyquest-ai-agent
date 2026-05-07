"use client";

import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  label: string;
  icon: ReactNode;
  value: string;
  options: SelectOption[];
  onValueChange: (value: string) => void;
}

export function CustomSelect({
  label,
  icon,
  value,
  options,
  onValueChange,
}: CustomSelectProps) {
  return (
    <div className="relative">
      <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-zinc-200">
        {icon}
        {label}
      </span>
      <Select.Root value={value} onValueChange={onValueChange}>
        <Select.Trigger className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/35 px-4 py-3 text-left text-sm font-semibold text-white outline-none transition hover:border-teal-300/35 hover:bg-white/8 focus:border-teal-300/50 focus:ring-2 focus:ring-teal-300/20 data-[state=open]:border-teal-300/50 data-[state=open]:bg-white/10">
          <Select.Value />
          <Select.Icon>
            <ChevronDown
              size={18}
              className="text-zinc-400 transition group-data-[state=open]:rotate-180 group-data-[state=open]:text-teal-100"
            />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Content
            position="popper"
            sideOffset={8}
            className="z-[80] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-2xl border border-white/12 bg-zinc-950/95 p-2 text-white shadow-2xl shadow-black/50 backdrop-blur-xl data-[state=open]:animate-in data-[state=closed]:animate-out"
          >
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.16 }}
            >
              <Select.Viewport>
                {options.map((option) => (
                  <Select.Item
                    key={option.value}
                    value={option.value}
                    className="flex cursor-pointer select-none items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-200 outline-none transition data-[highlighted]:bg-teal-300/12 data-[highlighted]:text-white data-[state=checked]:bg-teal-300/15 data-[state=checked]:text-teal-100"
                  >
                    <Select.ItemText>{option.label}</Select.ItemText>
                    <Select.ItemIndicator>
                      <Check size={16} />
                    </Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.Viewport>
            </motion.div>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}
