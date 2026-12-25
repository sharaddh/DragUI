export const registry = [
  {
    type: "ContactForm",
    label: "Contact form",
    defaultProps: { title: "Get in touch", submitLabel: "Send message", success: "Thanks! Your message was sent." },
    propsSchema: { title: {label:"Title"}, submitLabel: {label:"Button label"}, success: {label:"Confirmation"} },
  },
  {
    type: "Heading",
    label: "Heading",
    defaultProps: {
      text: "Your headline here",
      level: "h2",
      className: "font-bold tracking-tight",
      fontSize: "32px",
      fontWeight: "700",
      color: "#0f172a",
    },
    propsSchema: {
      text: { type: "text", label: "Heading Text" },
      level: { type: "select", label: "Level" },
      className: { type: "text", label: "Tailwind Classes" },
      fontSize: { type: "text", label: "Font Size" },
      color: { type: "color", label: "Text Color" },
    },
  },
  {
    type: "Text",
    label: "Text",
    defaultProps: {
      text: "Write something great...",
      className: "text-base",
      fontSize: "16px",
      color: "#334155",
    },
    propsSchema: {
      text: { type: "text", label: "Text" },
      className: { type: "text", label: "Tailwind Classes" },
      fontSize: { type: "text", label: "Font Size" },
      color: { type: "color", label: "Text Color" },
    },
  },
  {
    type: "Paragraph",
    label: "Paragraph",
    defaultProps: {
      text: "Add a short paragraph to describe your product or feature in a sentence or two.",
      className: "leading-relaxed",
      fontSize: "15px",
      color: "#475569",
    },
    propsSchema: {
      text: { type: "text", label: "Paragraph" },
      className: { type: "text", label: "Tailwind Classes" },
    },
  },
  {
    type: "Button",
    label: "Button",
    defaultProps: {
      text: "Click Me",
      className:
        "bg-cyan-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-cyan-600 transition cursor-pointer",
    },
    propsSchema: {
      text: { type: "text", label: "Button Text" },
      href: { type: "url", label: "Button link (optional)" },
      className: { type: "text", label: "Tailwind Classes" },
    },
  },
  {
    type: "Input",
    label: "Input",
    defaultProps: {
      label: "Email address",
      placeholder: "you@example.com",
      type: "email",
      className: "max-w-sm",
    },
    propsSchema: {
      label: { type: "text", label: "Label" },
      placeholder: { type: "text", label: "Placeholder" },
      type: { type: "select", label: "Input Type" },
    },
  },
  {
    type: "Image",
    label: "Image",
    defaultProps: {
      src: "https://placehold.co/640x360/e2e8f0/475569?text=DropUI+Image",
      alt: "Placeholder image",
      className: "rounded-xl object-cover max-w-md",
      width: "100%",
    },
    propsSchema: {
      src: { type: "text", label: "Image URL" },
      alt: { type: "text", label: "Alt Text" },
    },
  },
  {
    type: "Link",
    label: "Link",
    defaultProps: {
      text: "Learn more",
      href: "https://example.com",
      className: "text-cyan-600 font-medium underline-offset-2 hover:underline",
    },
    propsSchema: {
      text: { type: "text", label: "Link Text" },
      href: { type: "text", label: "URL" },
    },
  },
  {
    type: "List",
    label: "List",
    defaultProps: {
      items: ["Drag and drop components", "Customize styles visually", "Save and pull with CLI"],
      ordered: false,
      className: "space-y-1 text-slate-600 list-disc pl-5",
    },
    propsSchema: {
      items: { type: "list", label: "Items" },
      ordered: { type: "boolean", label: "Ordered" },
    },
  },
  {
    type: "Divider",
    label: "Divider",
    defaultProps: {
      className: "border-slate-200",
      marginTop: "16px",
      marginBottom: "16px",
    },
    propsSchema: {
      className: { type: "text", label: "Tailwind Classes" },
    },
  },
  {
    type: "Container",
    label: "Container",
    defaultProps: {
      className:
        "flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 min-h-[180px]",
    },
    propsSchema: {
      className: { type: "text", label: "Tailwind Classes" },
    },
  },
  {
    type: "Sidebar",
    label: "Sidebar",
    defaultProps: {
      className:
        "flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 min-h-[220px] w-56",
    },
    propsSchema: {
      className: { type: "text", label: "Tailwind Classes" },
    },
  },
];

export const styleFieldMeta = {
  display: {
    label: "Display",
    type: "select",
    options: ["block", "flex", "grid", "inline-block", "inline-flex", "none"],
  },
  flexDirection: {
    label: "Flex Direction",
    type: "select",
    options: ["row", "column", "row-reverse", "column-reverse"],
  },
  flexWrap: {
    label: "Flex Wrap",
    type: "select",
    options: ["nowrap", "wrap", "wrap-reverse"],
  },
  justifyContent: {
    label: "Justify Content",
    type: "select",
    options: ["flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly"],
  },
  alignItems: {
    label: "Align Items",
    type: "select",
    options: ["stretch", "flex-start", "center", "flex-end", "baseline"],
  },
  gap: { label: "Gap", type: "unit" },
  position: {
    label: "Position",
    type: "select",
    options: ["static", "relative", "absolute", "fixed", "sticky"],
  },
  padding: { label: "Padding", type: "unit" },
  paddingTop: { label: "Padding Top", type: "unit" },
  paddingRight: { label: "Padding Right", type: "unit" },
  paddingBottom: { label: "Padding Bottom", type: "unit" },
  paddingLeft: { label: "Padding Left", type: "unit" },
  margin: { label: "Margin", type: "unit" },
  marginTop: { label: "Margin Top", type: "unit" },
  marginRight: { label: "Margin Right", type: "unit" },
  marginBottom: { label: "Margin Bottom", type: "unit" },
  marginLeft: { label: "Margin Left", type: "unit" },
  fontSize: { label: "Font Size", type: "unit" },
  fontWeight: {
    label: "Font Weight",
    type: "select",
    options: ["300", "400", "500", "600", "700", "800", "900"],
  },
  fontFamily: { label: "Font Family", type: "text" },
  lineHeight: { label: "Line Height", type: "text" },
  letterSpacing: { label: "Letter Spacing", type: "unit" },
  textAlign: {
    label: "Text Align",
    type: "select",
    options: ["left", "center", "right", "justify"],
  },
  textDecoration: {
    label: "Text Decoration",
    type: "select",
    options: ["none", "underline", "line-through", "overline"],
  },
  textTransform: {
    label: "Text Transform",
    type: "select",
    options: ["none", "uppercase", "lowercase", "capitalize"],
  },
  backgroundColor: { label: "Background", type: "color" },
  color: { label: "Text Color", type: "color" },
  borderRadius: { label: "Border Radius", type: "unit" },
  borderWidth: { label: "Border Width", type: "unit" },
  borderStyle: {
    label: "Border Style",
    type: "select",
    options: ["none", "solid", "dashed", "dotted", "double"],
  },
  borderColor: { label: "Border Color", type: "color" },
  boxShadow: { label: "Box Shadow", type: "text" },
  opacity: { label: "Opacity", type: "range", min: 0, max: 1, step: 0.05 },
  width: { label: "Width", type: "unit" },
  height: { label: "Height", type: "unit" },
  minWidth: { label: "Min Width", type: "unit" },
  minHeight: { label: "Min Height", type: "unit" },
  maxWidth: { label: "Max Width", type: "unit" },
  maxHeight: { label: "Max Height", type: "unit" },
  overflow: {
    label: "Overflow",
    type: "select",
    options: ["visible", "hidden", "auto", "scroll", "clip"],
  },
  cursor: {
    label: "Cursor",
    type: "select",
    options: ["default", "pointer", "grab", "grabbing", "text", "not-allowed"],
  },
  zIndex: { label: "Z-Index", type: "number" },
  transition: { label: "Transition", type: "text" },
};

export const STYLE_FIELDS = Object.keys(styleFieldMeta);
