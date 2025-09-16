import React from "react";
import {AiOutlineLoading3Quarters} from "react-icons/ai";

interface Props {
  text: string;
  isLoading: boolean;
  onClick?: () => void;
}

const ActionButton: React.FC<Props> = ({text = "", onClick, isLoading}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex flex-row justify-center content-center items-center text-center gap-x-2 focus:outline-none  text-white bg-purple-700 font-medium rounded-lg text-sm p-2">
      {isLoading && (
        <AiOutlineLoading3Quarters
          fontSize={12}
          className="text-white animate-spin fill-white"
        />
      )}
      {text}
    </button>
  );
};

export default ActionButton;
