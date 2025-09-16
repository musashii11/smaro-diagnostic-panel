import React from "react";
import Select, {StylesConfig} from "react-select";
import {FormikErrors, FormikTouched} from "formik";
import Colors from "@/theme/Colors";

interface OwnProps {
    label: string;
    value: any;
    setValue: (val: any) => void;
    options: { label: string, value: any, color: string }[];
    errorText?: string | string[] | FormikErrors<any> | FormikErrors<any>[] | undefined;
    type?: React.HTMLInputTypeAttribute;
    touched: boolean | FormikTouched<any> | FormikTouched<any>[] | undefined;
}

type Props = OwnProps;

const MultiSelectBox: React.FC<Props> = ({
                                             label, value, setValue, options, errorText, touched
                                         }) => {

    const selectStyles: StylesConfig<{ label: string; value: string, color: string }, true> = {
        option: (baseStyles) => ({
            ...baseStyles,
            color: "black",
        }),
        container: (baseStyles) => ({
            ...baseStyles,
            width: "100%",
        }),
        control: (baseStyles) => ({
            ...baseStyles,
            backgroundColor: Colors.white,
        }),
        singleValue: (baseStyles) => ({
            ...baseStyles,
            paddingLeft: "10px",
            paddingRight: "10px",
        }),
        menu: (baseStyles) => ({
            ...baseStyles,
            maxHeight: "300px",
        }),
        menuList: (baseStyles) => ({
            ...baseStyles,
            maxHeight: "300px",
            overflowY: "auto",
        }),

    };

    return (
        <div className="flex flex-col">
            <h4 className="text-sm capitalize text-black mb-[6px]">{label}</h4>
            <div>
                <Select
                    value={value}
                    styles={selectStyles}
                    onChange={item => setValue(item)}
                    options={options}
                    className="w-full text-base font-normal placeholder:-translate-x-[10px] text-black bg-white"
                    classNamePrefix="select"
                    isMulti={true}
                />
            </div>
            {touched && errorText && (
                <span className="text-xs text-red-600">{String(errorText)}</span>
            )}
        </div>
    );
};

export default MultiSelectBox;
