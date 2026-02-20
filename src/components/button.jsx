const Button = ({
  children,
  onClick,
  type = "button",
  variant = "primary",
  disabled = false
}) => {

  const base = "btn";

  const styles = {
    primary: "btn-primary",
    secondary: "btn-secondary",
    danger: "btn-danger"
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${styles[variant]} ${
        disabled ? "opacity-50 cursor-not-allowed" : ""
      }`}
    >
      {children}
    </button>
  );
};

export default Button;