import React, { Fragment } from "react";
import { MdChatBubble, MdOutlineRemoveRedEye } from "react-icons/md";
import { TbBoxMultiple, TbBrandStackshare } from "react-icons/tb";
import { FaFilePdf } from "react-icons/fa";
import { BiLoaderCircle } from "react-icons/bi";
import DocxSaveButton from "@/components/Common/DocxSaveButton";
import { Tooltip } from "react-tooltip";
import { ReportAnalysisTypes } from "@/types";
import classNames from "classnames";
import useNotification from "@/hooks/useNotification";
import useAuth from "@/hooks/useAuth"
import { strcmp } from "@/utils/utils";

interface ActionProps {
    isParent?: boolean;
    item: ReportAnalysisTypes;
    onPressActionBtn: (action: "view" | "report-viewer" | "pdf-viewer" | "show-multi-modal" | "show-share-modal" | "chat-box" | "pacs-report-viewer", params: ReportAnalysisTypes) => void;
}

const Actions: React.FC<ActionProps> = ({ item, isParent = false, onPressActionBtn }) => {
    const { notifications } = useNotification()

    const { user } = useAuth()

    let showPACS = false
    if (user?.branch_type == "PACS") {
        showPACS = true
    }

    const checkNotification = () => {
        const _bool = notifications.find((_x: any) => _x.misc_id === item.id)

        if (_bool) {
            return true
        }

        return false
    }

    const checkReportStatus = () => {
        if (strcmp(item?.report_status) === "completed") {
            if (item?.modality === "X-RAY" || item.approved === 1 || item.modality === null) {
                return true
            }
        }
        return false
    }

    return (
        <Fragment>
            <div className="flex items-center gap-x-1">
                {
                    showPACS ? <button data-tooltip-id="view-pacs-report-tooltip" data-tooltip-content="View PACS Report"
                        onClick={() => onPressActionBtn("pacs-report-viewer", item)}
                        className="bg-[#451946] items-center justify-center p-1.5 rounded-lg" >
                        <MdOutlineRemoveRedEye className="fill-white" />
                        <Tooltip id="view-report-tooltip" />
                    </button>
                        :
                        <button data-tooltip-id="view-report-tooltip" data-tooltip-content="View Report"
                            onClick={() => onPressActionBtn("report-viewer", item)}
                            className="bg-[#45197F]  items-center justify-center p-1.5 rounded-lg">
                            <MdOutlineRemoveRedEye className="fill-white" />
                            <Tooltip id="view-report-tooltip" />
                        </button>
                }




                {
                    isParent && item.is_parent === 1 &&
                    <button data-tooltip-id="multiple-report-tooltip" data-tooltip-content="See Multiple Reports"
                        type="button" onClick={() => onPressActionBtn("show-multi-modal", item)}
                        className="text-white bg-purple-700 hover:bg-purple-800 rounded-lg  p-1.5">
                        <TbBoxMultiple className="text-white" />
                        <Tooltip id="multiple-report-tooltip" />
                    </button>
                }
                {
                    checkReportStatus() ?
                        <Fragment>
                            <div
                                data-tooltip-id="pdf" data-tooltip-content="See PDF report"
                                className="relative flex justify-center items-center group">
                                <button onClick={() => onPressActionBtn("pdf-viewer", item)}
                                    className="bg-[#101ee3] flex items-center justify-center p-1.5 rounded-lg">
                                    <FaFilePdf className="fill-white" />
                                </button>
                                <Tooltip id="pdf" />
                            </div>
                            <div data-tooltip-id="docx" data-tooltip-content="Save as DOCX">
                                <DocxSaveButton item={item} />
                                <Tooltip id="docx" />
                            </div>
                        </Fragment> :
                        <Fragment>
                            <div
                                data-tooltip-id="pdf-wait" data-tooltip-content="Please wait..."
                                className="relative flex justify-center items-center group">
                                <button
                                    className="bg-[#101ee3] flex items-center justify-center p-1.5 rounded-lg disabled">
                                    <BiLoaderCircle className="text-white motion-safe:animate-spin" />
                                </button>
                                <Tooltip id="pdf-wait" />
                            </div>
                            <div
                                data-tooltip-id="docx-wait" data-tooltip-content="Please wait..."
                                className="relative flex justify-center items-center group">
                                <button
                                    className="bg-green-500 flex items-center justify-center p-1.5 rounded-lg disabled">
                                    <BiLoaderCircle className="text-white motion-safe:animate-spin" />
                                </button>
                                <Tooltip id="docx-wait" />
                            </div>
                        </Fragment>
                }
                <button data-tooltip-id="view-report-tooltip" data-tooltip-content="Share"
                    onClick={() => onPressActionBtn("show-share-modal", item)}
                    className="text-white bg-purple-600 hover:bg-purple-900 rounded-lg  p-1.5">
                    <TbBrandStackshare className="text-white" />
                    <Tooltip id="share-tooltip" />
                </button>

                {
                    <div onClick={() => onPressActionBtn("chat-box", item)} className="cursor-pointer relative">
                        <div
                            className={classNames(
                                "w-2 h-2 rounded-full bg-red-500 absolute -right-0.5 -top-0.5 animate-pulse text-center",
                                !checkNotification() && "hidden",
                            )}></div>
                        <MdChatBubble size={24} className="fill-purple-600 cursor-pointer" />
                    </div>
                }
            </div>

        </Fragment>
    )
}

export default Actions;
