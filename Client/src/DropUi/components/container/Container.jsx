import React from "react";

const ContainerComponent = React.forwardRef(({ children, className = "", style, text, ...props }, ref) => {
  return (
    <div ref={ref} className={className} style={style}>
      {text ? <span>{text}</span> : null}
      {children}
    </div>
  );
});

ContainerComponent.displayName = "Container";

export const Container = React.memo(ContainerComponent);
