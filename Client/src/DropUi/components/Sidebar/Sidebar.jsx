import React from "react";

const SidebarComponent = React.forwardRef(({ children, className = "", style, text }, ref) => {
  const hasChildren = React.Children.count(children) > 0;
  return (
    <div ref={ref} className={className} style={style}>
      {text ? <span>{text}</span> : null}
      {hasChildren ? (
        children
      ) : !text ? (
        <span className="flex h-full min-h-[120px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-xs font-medium text-slate-400">
          Sidebar
        </span>
      ) : null}
    </div>
  );
});

SidebarComponent.displayName = "Sidebar";

export const Sidebar = React.memo(SidebarComponent);
