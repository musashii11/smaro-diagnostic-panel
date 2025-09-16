import React from "react";

interface OwnProps {
    onClick: any;
    children: React.ReactNode;
    className?:string;
}

type Props = OwnProps;

const Button: React.FC<Props> = ({onClick,children,className=""}) => {
  return (<button className={className} onClick={onClick}>{children}</button>);
};

export default Button;
