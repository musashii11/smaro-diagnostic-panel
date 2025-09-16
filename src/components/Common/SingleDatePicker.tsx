import React from "react"
import Datepicker, {DateType} from "react-tailwindcss-datepicker";
import calendarIcon from "@/assets/svg/calendar.svg"
import {XMarkIcon as ClearIcon} from "@heroicons/react/16/solid";
import classNames from "classnames";

interface Props {
    width?: string;
    value: { startDate: DateType, endDate: DateType };
    setValue: (params: any) => void;
    placeholder?: string;
    popoverDirection?: "up" | "down"
}


const SingleDatePicker: React.FC<Props> = ({
                                               value,
                                               setValue,
                                               placeholder = "dd/mm/yyyy",
                                               popoverDirection = "down"
                                           }) => {

    const handleValueChange = (newValue: any) => {
        setValue(newValue.startDate);
    }

    return (
        <div className="w-full border  border-[#DEE2E6] rounded-[6px]">
            <Datepicker
                useRange={false}
                asSingle={true}
                inputClassName={classNames("h-[36px] bg-none pl-4 text-sm font-normal text-black w-full outline-none rounded-[6px]")}
                placeholder={placeholder}
                toggleIcon={(open: boolean) => {
                    return open ? <img src={calendarIcon} alt="Date Picker"/> :
                        <ClearIcon className="h-5 w-5 text-gray-500"/>
                }}
                value={value}
                onChange={handleValueChange}
                displayFormat={"DD/MM/YYYY"}
                popoverDirection={popoverDirection}
            />
        </div>
    );
}

export default SingleDatePicker;
