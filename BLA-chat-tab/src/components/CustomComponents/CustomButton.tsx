import React from "react";
import "./CustomButton.css";

type CustomButtonProps = {
  text: string;
  variant:
    | "approve"
    | "reestimate"
    | "reject"
    | "edit"
    | "default"
    | "cancel"
    | "skip";
  onClick?: () => void;
  disabled?: boolean;
};

export default function CustomButton({
  text,
  variant,
  onClick,
  disabled = false,
}: CustomButtonProps) {
  return (
    <button
      className={`custom-button ${variant}`}
      onClick={onClick}
      disabled={disabled}
    >
      {text}
    </button>
  );
}
