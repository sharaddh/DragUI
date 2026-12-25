import React from "react";

const ButtonComponent = React.forwardRef(({
  text = "Button",
  className = "",
  style,
  children,
  ...props
}, ref) => {
  return (
    <button ref={ref} type="button" className={className} style={style} {...props}>
      {text}
      {children}
    </button>
  );
});

ButtonComponent.displayName = "Button";

export const Button = React.memo(ButtonComponent);
