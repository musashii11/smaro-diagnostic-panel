import React from "react";
import {MdOutlineRemoveRedEye} from "react-icons/md";
import {FiEdit} from "react-icons/fi";
import {FaFilePdf} from "react-icons/fa";
import {BiLoaderCircle} from "react-icons/bi";
import {ReportAnalysisTypes} from "@/types";
import {strcmp} from "@/utils/utils";
import DocxSaveButton from "@/components/Common/DocxSaveButton";
import {Tooltip} from "react-tooltip";

const iconSize = 15

interface ActionProps {
    item: ReportAnalysisTypes;
    onPressActionBtn: (action: any, params: any) => void;
}

const Actions: React.FC<ActionProps> = ({item, onPressActionBtn}) => {
    return (
        <div className="flex items-center gap-x-1">
            <button onClick={() => onPressActionBtn("ohif-viewer", item)}
                    className="bg-[#45197F] flex items-center justify-center p-1.5 rounded-lg">
                <MdOutlineRemoveRedEye className="fill-white" size={iconSize}/>
            </button>
            <button onClick={() => onPressActionBtn("edit", item)}
                    className="bg-[#0D6EFD] flex items-center justify-center p-1.5 rounded-lg">
                <FiEdit className="stroke-white" size={iconSize}/>
            </button>
            {
                strcmp(item?.report_status) === "completed" ?
                    <button
                        data-tooltip-id="pdf" data-tooltip-content="See PDF report"
                        onClick={() => onPressActionBtn("pdf-viewer", item)}
                            className="bg-[#101ee3] flex items-center justify-center p-1.5 rounded-lg">
                        <FaFilePdf className="fill-white"/>
                        <Tooltip id="pdf"/>
                    </button> :
                    <div
                        data-tooltip-id="pdf-wait" data-tooltip-content="Please wait..."
                        className="relative flex justify-center items-center group">
                        <button
                            className="bg-[#101ee3] flex items-center justify-center p-1.5 rounded-lg disabled">
                            <BiLoaderCircle className="text-white motion-safe:animate-spin"/>
                        </button>
                        <Tooltip id="pdf-wait"/>
                    </div>
            }
            {
                strcmp(item?.report_status) === "completed" ?
                    <div
                        data-tooltip-id="docx" data-tooltip-content="Save as DOC"
                    >
                        <DocxSaveButton item={item}/>
                        <Tooltip id={"docx"}/>
                    </div> : <div
                        data-tooltip-id="docx-wait" data-tooltip-content="Please wait..."
                        className="relative flex justify-center items-center group">
                        <button
                            className="bg-green-500 flex items-center justify-center p-1.5 rounded-lg disabled">
                            <BiLoaderCircle className="text-white motion-safe:animate-spin"/>
                        </button>
                        <Tooltip id={"docx-wait"}/>
                    </div>
            }
        </div>
    )
}

export default Actions;
