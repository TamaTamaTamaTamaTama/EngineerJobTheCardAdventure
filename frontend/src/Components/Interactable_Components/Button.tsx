import React from "react"

type ButtonProps = {
    label: string;
    handleClick?: (event: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>;
    type?: "button" | "submit" | "reset";
    disabled?: boolean;
    loading?: boolean;
    className?: string;
}

export const My_button = (props: ButtonProps) => {
    return (
        <button
            type={props.type || "button"}
            onClick={props.handleClick}
            className={`btn-primary inline-btn ${props.className ?? 'small-btn'} ${props.disabled ? 'opacity-50 pointer-events-none' : ''}`}
            disabled={props.disabled}
        >
            <span>{props.label}</span>
            {props.loading ? (
                <span className="spinner" aria-hidden="true"></span>
            ) : null}
        </button>
    )
}