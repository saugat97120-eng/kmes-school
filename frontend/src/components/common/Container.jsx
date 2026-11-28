export default function Container({
  children,
  className = "",
  size = "default",
  as: Component = "div",
  ...rest
}) {
  const sizes = {
    default: "max-w-7xl",
    wide: "max-w-[1320px]",
    narrow: "max-w-4xl",
    prose: "max-w-[720px]",
    full: "max-w-full",
  };

  const maxWidthClass = sizes[size] || sizes.default;

  return (
    <Component
      className={`mx-auto w-full ${maxWidthClass} px-4 sm:px-6 lg:px-8 ${className}`}
      {...rest}
    >
      {children}
    </Component>
  );
}
