import { registry } from "./registry";
import { loadPersistedTheme } from "./theme";
import { createContext } from "react";

export const PageContext = createContext({ registry: [], editing: true });

export const canNest = node => ["Container", "Sidebar", "div", "root", "container", "sidebar"].includes(node.type);
export const flatten = node => [node, ...(node.children || []).flatMap(flatten)];
export const makeNode = (component, props = {}, children = []) => ({
  id: crypto.randomUUID(),
  type: component.type,
  label: component.label,
  props: { ...component.defaultProps, ...props },
  ...(component.remote ? { code: component.template, propsSchema: component.propsSchema } : {}),
  children,
});

export function starter(kind) {
  const theme = loadPersistedTheme();
  const block = (type, props, children) => makeNode(registry.find(c => c.type === type), props, children);
  const contact = kind === "contact";
  const portfolio = kind === "portfolio";
  const accent = portfolio ? "#bdf5d0" : contact ? "#ffe5c6" : "#e1daff";
  const ink = portfolio ? "#142f29" : contact ? "#733a18" : "#251946";
  const title = contact ? "Let’s work together." : portfolio ? "Alex Morgan" : "Ideas into motion.";
  return block("Container", {
    className: "", display: "flex", flexDirection: "column", gap: "20px",
    padding: "8%", borderRadius: theme.borderRadius, backgroundColor: accent, color: ink,
    fontFamily: theme.fontFamily, alignItems: "flex-start",
  }, [
    block("Text", { text: contact ? "CONTACT   /   01" : portfolio ? "PORTFOLIO   /   2026" : "ORBIT   ✳   STUDIO", color: ink, fontWeight: "700", letterSpacing: "2px", fontSize: "12px" }),
    block("Heading", { text: title, level: "h1", color: ink, fontSize: "52px", lineHeight: "1.1" }),
    block("Paragraph", { text: contact ? "Share a little about your project and I’ll get back to you." : portfolio ? "Independent product designer focused on accessible digital experiences." : "We design thoughtful digital products for ambitious teams.", fontSize: "18px", color: ink }),
    contact ? block("ContactForm", { title: "Send a message" }) :
      block("Link", { text: "Get in touch  ↗", href: "mailto:hello@example.com", color: "#ffffff", backgroundColor: ink, padding: "12px 20px", borderRadius: theme.borderRadius, className: "inline-block font-semibold" }),
  ]);
}
