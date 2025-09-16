import React from "react";
import chevronDownIcon from "@/assets/svg/chevron-down.svg"


interface Props {
    width?: string;
    onChange: (arg: number) => void;
    value: string;
}

const StatusOption: React.FC<Props> = ({width, value, onChange}) => {
    const status_options = [
        {title: "Active", value: 1},
        {title: "In Active", value: 2}
    ]
    return (
        <div style={{width: `${width}rem`}}
             className="border bg-white border-[#DEE2E6] rounded-[6px] flex relative items-center">
            <select
                style={{WebkitAppearance: "none"}}
                className="bg-white outline-none w-full text-[#ADB5BD] pl-4 h-[36px] text-sm font-normal rounded-[6px]"
                onChange={(e) => onChange?.(Number(e.target.value))}
                defaultValue={value ?? ""}
            >
                <option value="0">Select Status</option>
                {
                    status_options.map((item: { title: string, value: number }, i: number) => {
                        return <option key={i} value={item.value}>{item.title}</option>;
                    })
                }
            </select>
            <img className="absolute right-0 mr-4" src={chevronDownIcon} alt=""/>
        </div>
    )
}

export default StatusOption;
