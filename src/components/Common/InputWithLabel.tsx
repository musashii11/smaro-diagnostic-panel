import React from "react";
import {FormikErrors} from "formik";
import {isStr} from "@/utils/utils";

interface OwnProps {
  label: string | number;
  value: string | number;
  onChange: any;
  placeholder?: string;
  lineBreak?: number;
  errorText?:
    | string
    | string[]
    | FormikErrors<any>
    | FormikErrors<any>[]
    | undefined;
  type?: React.HTMLInputTypeAttribute;
  disabled?: boolean;
}

type Props = OwnProps;

const InputWithLabel: React.FC<Props> = ({
  label,
  onChange,
  lineBreak = 0,
  value,
  placeholder = "",
  errorText,
  type,
  disabled,
}) => {
  const break_str = Array.from(
    {length: lineBreak},
    (_, index) => index + 1,
  ).map((_, index) => {
    return <br key={index} />;
  });
  return (
    <div className="flex flex-col">
      <h4 className="text-sm capitalize text-black mb-[6px]">
        {label}
        {break_str}
      </h4>
      <div>
        <input
          className="w-full font-sm text-black px-2 py-[5px] bg-white border border-[#DEE2E6] outline-none rounded-[6px]"
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
        />
      </div>
      {isStr(errorText) && (
        <span className="text-xs text-red-600">{String(errorText)}</span>
      )}
    </div>
  );
};

export default InputWithLabel;
