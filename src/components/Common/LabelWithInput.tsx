import React from "react";
import {FormikErrors, FormikTouched} from "formik";
import {isStr} from "@/utils/utils";

interface OwnProps {
    label: string;
    value: string;
    onChange: any;
    placeholder?: string;
    lineBreak?: number;
    errorText?: string | string[] | FormikErrors<any> | FormikErrors<any>[] | undefined;
    type?: React.HTMLInputTypeAttribute;
    touched?: boolean | FormikTouched<any> | FormikTouched<any>[] | undefined
}

type Props = OwnProps;

const LabelWithInput: React.FC<Props> = ({
                                             label,
                                             onChange,
                                             value,
                                             lineBreak = 0,
                                             placeholder = "",
                                             errorText,
                                             type
                                         }) => {
    const break_str = Array.from({length: lineBreak}, (_, index) => index + 1).map((_, index) => {
        return <br key={index}/>
    });
    return (
        <div className="flex flex-col">
            <h4 className="text-sm capitalize text-black mb-[6px]">{label}{break_str}</h4>
            <div>
                <input
                    className="w-full font-sm text-black px-2 py-[5px] bg-white border border-[#DEE2E6] outline-none rounded-[6px]"
                    type={type} value={value} onChange={onChange} placeholder={placeholder}
                />
            </div>
            {isStr(errorText) && <span className="text-xs text-red-600 mt-1">{String(errorText)}</span>}
        </div>
    )
}

export default LabelWithInput;
