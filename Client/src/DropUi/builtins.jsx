import React from "react";

const forward = (name, render) => {
  const Component = React.forwardRef(render);
  Component.displayName = name;
  return React.memo(Component);
};

const hasChildren = (children) =>
  React.Children.count(children) > 0;

const mergeClass = (base, className) =>
  [base, className].filter(Boolean).join(" ");

export const Heading = forward("Heading", ({ text, level, children, className = "", style, ...rest }, ref) => {
  const Tag = ["h1", "h2", "h3", "h4", "h5", "h6"].includes(level)
    ? level
    : "h2";
  return React.createElement(
    Tag,
    { ref, className, style },
    text,
    hasChildren(children) ? children : null
  );
});

export const Text = forward("Text", ({ text, children, className = "", style }, ref) => (
  <span ref={ref} className={className} style={style}>
    {text}
    {hasChildren(children) ? children : null}
  </span>
));

export const Paragraph = forward("Paragraph", ({ text, children, className = "", style }, ref) => (
  <p ref={ref} className={className} style={style}>
    {text}
    {hasChildren(children) ? children : null}
  </p>
));

export const Input = forward("Input", ({ label, placeholder, type = "text", className = "", style }, ref) => (
  <div ref={ref} className={mergeClass("flex flex-col gap-1.5", className)} style={style}>
    {label ? (
      <span className="text-xs font-semibold text-slate-600">{label}</span>
    ) : null}
    <input
      type={type}
      placeholder={placeholder}
      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100"
      onChange={() => {}}
    />
  </div>
));

export const Image = forward("Image", ({ src, alt, className = "", style, ...rest }, ref) => (
  <img
    ref={ref}
    src={src || "https://placehold.co/640x360/e2e8f0/475569?text=Image"}
    alt={alt || ""}
    className={mergeClass("block", className)}
    style={style}
    draggable={false}
  />
));

export const Link = forward("Link", ({ text, href, children, className = "", style }, ref) => (
  <a
    ref={ref}
    href={href || "#"}
    onClick={(event) => event.preventDefault()}
    className={className}
    style={style}
  >
    {text}
    {hasChildren(children) ? children : null}
  </a>
));

export const List = forward("List", ({ items, ordered, children, className = "", style }, ref) => {
  const Tag = ordered ? "ol" : "ul";
  const values = Array.isArray(items) ? items : [];
  return (
    <Tag ref={ref} className={mergeClass(ordered ? "list-decimal" : "list-disc", className)} style={style}>
      {values.map((item, index) => (
        <li key={index}>{String(item)}</li>
      ))}
      {hasChildren(children) ? children : null}
    </Tag>
  );
});

export const Divider = forward("Divider", ({ className = "", style }, ref) => (
  <hr ref={ref} className={mergeClass("border-t border-slate-200", className)} style={style} />
));
