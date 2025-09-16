import React, {useEffect, useState} from "react";
import Select, {StylesConfig} from "react-select";
import Colors from "@/theme/Colors";
import {isArray} from "@/utils/utils";

interface OwnProps {
    label: string;
    value: any;
    setValue: (val: any) => void;
    options: any[];
}

type Props = OwnProps;

const CustomSelectBox: React.FC<Props> = ({label, value, setValue, options}) => {

    const selectStyles: StylesConfig<{ label: string; value: string, color: string }, true> = {
        option: (baseStyles) => {
            return {
                ...baseStyles,
                color: "black",
            }
        },
        container: (baseStyles) => {
            return {
                ...baseStyles,
                width: "100%",
                backgroundColor: Colors.white,
            }
        },
        singleValue: (baseStyle) => {
            return {
                ...baseStyle,
                paddingLeft: "5px",
                paddingRight: "5px",
            }
        }
    }


    const [selected, setSelected] = useState({
        value: "",
        label: label,
        color: "black"
    });


    useEffect(() => {
        if (isArray(options)) {
            const item = options.find(item => item.value === value);
            if (item !== undefined && item !== null) {
                setSelected(item);
                
            } else {
                setSelected({color: "", label: label, value: ""})
            }
        }
        

    }, [options, value]);

    return (
        <Select
            value={selected}
            styles={selectStyles}
            onChange={item => setValue(item)}
            options={options}
            className="text-base font-normal text-black bg-white"
            placeholder={label}
        />
    );
};

export default CustomSelectBox;
