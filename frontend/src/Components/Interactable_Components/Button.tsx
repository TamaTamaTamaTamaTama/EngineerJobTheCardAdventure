import React from "react"

type ButtonProps = {
    label: string;
    handleClick?: (event: React.MouseEvent<HTMLButtonElement>) => void
    type?: "button" | "submit" | "reset";
}

export const My_button = (props: ButtonProps) => {
    return (
        <button
            type={props.type || "button"}
            onClick={props.handleClick}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
            {props.label}
        </button>
    )
}