export const SidebarConfig = {
  type: "Sidebar",
  label: "Sidebar",
  defaultProps: {
    className: "flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 min-h-[220px] w-56",
  },
  propsSchema: {
    className: { type: "text", label: "Tailwind Classes" },
  },
};
