export const ContainerConfig = {
  type: "Container",
  label: "Container",
  defaultProps: {
    className:
      "flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 min-h-[180px]",
  },
  propsSchema: {
    className: { type: "text", label: "Tailwind Classes" },
  },
};
