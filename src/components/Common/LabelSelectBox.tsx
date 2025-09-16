import React, {useEffect, useState} from "react";
import Select, {StylesConfig} from "react-select";
import {FormikErrors, FormikTouched} from "formik";
import Colors from "@/theme/Colors";
import {isStr} from "@/utils/utils";

interface OwnProps {
    label: string;
    value: any;
    setValue: (val: any) => void;
    options: { label: any, value: any, color: string }[];
    errorText?: string | string[] | FormikErrors<any> | FormikErrors<any>[] | undefined;
    touched?: boolean | FormikTouched<any> | FormikTouched<any>[] | undefined;
    disabled?: boolean;
}

type Props = OwnProps;

const LabelSelectBox: React.FC<Props> = ({label, value, setValue, options, errorText, disabled = false}) => {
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
                paddingLeft: "10px",
                paddingRight: "10px",
            }
        }
    }

    const [selected, setSelected] = useState({
        value: "",
        label: "",
        color: "black"
    });
    useEffect(() => {
        const item = options.find(item => item.value === value);
        if (item !== undefined && item !== null) {
            setSelected(item);
        }
    }, [options, value]);
    return (
        <div className="flex flex-col">
            <h4 className="text-sm capitalize text-black mb-[6px]">{label}</h4>
            <div>
                <Select
                    value={selected}
                    styles={selectStyles}
                    onChange={item => setValue(item)}
                    options={options}
                    className="text-base font-normal text-black bg-white"
                    isDisabled={disabled}
                />
            </div>
            {isStr(errorText) && <span className="text-xs text-red-600">{String(errorText)}</span>}
        </div>
    );
};

export default LabelSelectBox;
