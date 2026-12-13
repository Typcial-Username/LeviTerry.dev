import React from "react";
import styles from "../styles/TextInput.module.css";

type TextInputType =
  | "text"
  | "email"
  | "submit"
  | "button"
  | "checkbox"
  | "color"
  | "date"
  | "datetime-local"
  | "file"
  | "hidden"
  | "image"
  | "month"
  | "number"
  | "password"
  | "radio"
  | "range"
  | "reset"
  | "search"
  | "tel"
  | "time"
  | "url"
  | "week";

interface TextInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  type?: TextInputType;
}

/** Styled <input>. Every standard input prop (onChange, value, required...) is passed through. */
export const TextInput = ({ type = "text", autoComplete = "off", className, ...props }: TextInputProps) => {
  return (
    <input
      {...props}
      type={type}
      autoComplete={autoComplete}
      className={className ? `${styles.input} ${className}` : styles.input}
    />
  );
};
