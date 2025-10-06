import React from "react"

type ButtonProps = {
    label: string;
    handleClick?: (event: React.MouseEvent<HTMLButtonElement>) => void
}

export const My_button = (props: ButtonProps) => {
    return (
        <button onClick={props.handleClick}>{props.label}</button>
    )
}