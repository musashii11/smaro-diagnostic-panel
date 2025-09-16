import React from "react";
import useSearch from "@/hooks/useSearch";
import { InputEvent } from "@/types";
import {CiSearch} from "react-icons/ci";

interface SearchBarProps {
    placeholder?: string;
    onChange?: (value: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({placeholder = "Search...",onChange}) => {
    const { onSetSearch } = useSearch();
    return (
        <div className="flex gap-x-2 items-center w-full  border px-4 border-gray-300 py-1 h-full rounded-[4px] focus-within:border-blue-500 focus-within:border-2 ">
            <CiSearch size={23} className="text-gray-800" />
            <input
                type="text"
                placeholder={placeholder}
                className="bg-white w-full text-[16px] font-normal h-full placeholder:text-gray-800 outline-none"
                onChange={(e: InputEvent) => onChange ? onChange(e.target.value) : onSetSearch(e.target.value)}
            />
        </div>
    );
};

export default SearchBar;
