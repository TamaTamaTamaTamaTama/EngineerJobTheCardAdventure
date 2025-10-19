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
            className="btn-primary"
        >
            {props.label}
        </button>
    )
}