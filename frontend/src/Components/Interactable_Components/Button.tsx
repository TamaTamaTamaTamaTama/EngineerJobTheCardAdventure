import React from "react"

type ButtonProps = {
    label: string;
    handleClick?: (event: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>;
    type?: "button" | "submit" | "reset";
    disabled?: boolean;
    loading?: boolean;
    className?: string;
    style?: React.CSSProperties;
}

export const My_button = (props: ButtonProps) => {
    const onMouseOnly = (e: React.MouseEvent<HTMLButtonElement>) => {
        const native = e.nativeEvent as any;
        const isMouse = (typeof MouseEvent !== 'undefined' && native instanceof MouseEvent) || native.pointerType === 'mouse';
        if (!isMouse) {
            e.preventDefault();
            e.stopPropagation();
            return;
        }
        props.handleClick && props.handleClick(e);
    };

    return (
        <button
            type={props.type || "button"}
            onMouseDown={onMouseOnly}
            className={`btn-primary inline-btn ${props.className ?? 'small-btn'} ${props.disabled ? 'opacity-50 pointer-events-none' : ''}`}
            disabled={props.disabled}
            style={props.style}
        >
            <span>{props.label}</span>
            {props.loading ? (
                <span className="spinner" aria-hidden="true"></span>
            ) : null}
        </button>
    )
}