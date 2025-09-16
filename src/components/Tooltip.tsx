import React from "react";

interface Props {
    content: string;
}

const Tooltip: React.FC<Props> = ({content}) => {

    return (<div
        className="absolute bottom-full mb-2 hidden group-hover:block bg-gray-700 text-white text-sm p-2 rounded-md">
        {content}
        <div className="absolute w-2 h-2 bg-gray-700 transform rotate-45 -bottom-1 left-1/2 -translate-x-1/2"></div>
    </div>);
};

export default Tooltip;
