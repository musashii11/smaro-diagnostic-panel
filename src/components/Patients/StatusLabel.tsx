import React from "react";

interface OwnProps {
    status: number;
}

type Props = OwnProps;
const StatusLabel: React.FC<Props> = ({status}) => {

    let label = "";
    let styles ={backgroundColor: "#664D03", color: "#FFFFFF", borderRadius: "20px"};
    if (status === 1) {
        label = "Active";
        styles ={backgroundColor: "#84E1BC", color: "#333333", borderRadius: "20px"}
    }
    if (status === 0) {
        label = "In Active";
        styles ={backgroundColor: "#c0081b", color: "#FFFFFF", borderRadius: "20px"}
    }
    return (<div className="flex px-2 justify-center items-center w-fit h-[25px] rounded"
                 style={styles}>
        <p className="capitalize text-sm min-w-max font-semibold">{label}</p>
    </div>);
};

export default StatusLabel;
