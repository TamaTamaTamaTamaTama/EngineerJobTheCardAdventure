import React from "react"

type InputProps = {
    label: string;
    type?: "text" | "email" | "password" | "number";
    value: string;
    onChange?: (value: string) => void;
    error?: string;
    placeholder?: string;
    required?: boolean;
    name?: string;
}

export const My_input = (props: InputProps) => {
    return (
        <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-[var(--foreground)]">
                {props.label} {props.required && <span className="text-required">*</span>}
            </label>
            <input
                type={props.type || "text"}
                value={props.value}
                onChange={(e) => props.onChange && props.onChange(e.target.value)}
                placeholder={props.placeholder}
                name={props.name}
                required={props.required}
                className="input-base"
            />
            {props.error && <span className="text-sm text-[var(--destructive)]">{props.error}</span>}
        </div>
    )
}