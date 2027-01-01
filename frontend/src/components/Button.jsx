import { IconArrowUpRight } from "@tabler/icons-react";

const Button = ({
  buttonColor,
  textColor,
  buttonText,
  redirect,
  variant = "primary",
  className = "",
}) => {
  const handleClick = () => {
    if (redirect) {
      if (redirect.startsWith("http")) {
        window.open(redirect, "_blank", "noopener,noreferrer");
      } else {
        window.location.href = redirect;
      }
    }
  };

  const handleKeyDown = (event) => {
    if (redirect && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      handleClick();
    }
  };

  const variantClasses = {
    primary:
      "bg-[#1D4ED8] text-white hover:bg-[#1E40AF] shadow-[0_6px_16px_-6px_rgba(29,78,216,0.5)]",
    green:
      "bg-[#16A34A] text-white hover:bg-[#15803D] shadow-[0_6px_16px_-6px_rgba(22,163,74,0.45)]",
    gold:
      "bg-[#E5A538] text-[#1E293B] hover:bg-[#D99626] shadow-[0_6px_16px_-6px_rgba(229,165,56,0.5)]",
    white:
      "bg-white text-[#1E3A8A] hover:bg-[#EFF6FF] shadow-md",
  };

  const customStyle =
    buttonColor || textColor
      ? {
          ...(buttonColor ? { backgroundColor: buttonColor } : {}),
          ...(textColor ? { color: textColor } : {}),
        }
      : undefined;

  return (
    <button
      type="button"
      onClick={redirect ? handleClick : undefined}
      onKeyDown={handleKeyDown}
      style={customStyle}
      className={`group inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 cursor-pointer ${
        customStyle ? "" : variantClasses[variant] || variantClasses.primary
      } ${className}`}
    >
      <span>{buttonText}</span>
      <IconArrowUpRight
        size={16}
        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </button>
  );
};

export default Button;
