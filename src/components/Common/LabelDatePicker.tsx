import React from "react";
import {FormikErrors, FormikTouched} from "formik";
import SingleDatePicker from "./SingleDatePicker";
import {DateType} from "react-tailwindcss-datepicker";

interface OwnProps {
    label: string;
    width?: string;
    value: { startDate: DateType, endDate: DateType };
    setValue: (params: any) => void;
    placeholder?: string;
    errorText?: string | string[] | FormikErrors<any> | FormikErrors<any>[] | undefined;
    touched: boolean | FormikTouched<any> | FormikTouched<any>[] | undefined;
    popoverDirection?: "up" | "down"
}

type Props = OwnProps;

const LabelDatePicker: React.FC<Props> = ({
                                              label,
                                              setValue,
                                              value,
                                              placeholder = "",
                                              errorText,
                                              touched,
                                              popoverDirection = "down"
                                          }) => {
    return (
        <div className="flex flex-col">
            <h4 className="text-sm capitalize text-black mb-[6px]">{label}</h4>
            <div>
                <SingleDatePicker
                    value={value}
                    setValue={setValue}
                    placeholder={placeholder}
                    popoverDirection={popoverDirection}
                />
            </div>
            {touched && errorText !== undefined && String(errorText)?.length > 0 &&
                <span className="text-xs text-red-600">{String(errorText)}</span>}
        </div>
    )
}

export default LabelDatePicker;
