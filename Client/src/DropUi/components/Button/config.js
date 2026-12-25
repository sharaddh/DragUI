export const ButtonConfig = {
  type: "Button",
  label: "Button",
  defaultProps: {
    text: "Click Me",
    className:
      "bg-cyan-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-cyan-600 transition cursor-pointer",
  },
  propsSchema: {
    text: { type: "text", label: "Button Text" },
    className: { type: "text", label: "Tailwind Classes" },
  },
};
