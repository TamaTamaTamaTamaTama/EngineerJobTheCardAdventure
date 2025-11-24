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
            className={`btn-primary inline-flex items-center justify-center ${props.className ?? 'px-3 py-1 text-sm'} ${props.disabled ? 'opacity-50 pointer-events-none' : ''}`}
            disabled={props.disabled}
        >
            <span>{props.label}</span>
            {props.loading ? (
                <span className="ml-2 inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" aria-hidden="true"></span>
            ) : null}
        </button>
    )
}