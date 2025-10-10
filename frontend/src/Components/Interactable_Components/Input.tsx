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
            <label className="text-sm font-medium text-foreground">
                {props.label} {props.required && <span className="text-red-500">*</span>}
            </label>
            <input
                type={props.type || "text"}
                value={props.value}
                onChange={(e) => props.onChange && props.onChange(e.target.value)}
                placeholder={props.placeholder}
                name={props.name}
                required={props.required}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
        </div>
    )
}