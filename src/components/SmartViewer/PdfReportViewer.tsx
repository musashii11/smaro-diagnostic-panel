import React, { useEffect, useState } from "react";
import "@/components/SmartViewer/PdfReportViewer.css";
import { showErrorToast } from "@/utils/notify";
import { api } from "@/api/api";
import { Worker, Viewer } from "@react-pdf-viewer/core";
import { getFilePlugin } from "@react-pdf-viewer/get-file";
import "@react-pdf-viewer/core/lib/styles/index.css";
import { ReportAnalysisTypes } from "@/types";
import { IoPrintOutline } from "react-icons/io5";
import { Tooltip } from "react-tooltip";
import { isNum } from "@/utils/utils";
import axios from "axios";
import classNames from "classnames";

interface OwnProps {
    analysis: ReportAnalysisTypes;
    headerFooter: boolean;
}

type Props = OwnProps;

const PdfReportViewer: React.FC<Props> = ({ analysis, headerFooter }) => {
    const [pdfData, setPdfData] = useState<Uint8Array>();
    const [loading, setLoading] = useState<boolean>(true);

    const fetchPdf = async (item: ReportAnalysisTypes) => {
        try {
            const { data } = await axios.get(
                `${api.endpoints.getDocument.pdf}?branchId=${item.branch_id}&analysisId=${item.report_analysis_id}&radiologistId=${item.radiologist_id}&headerFooter=${headerFooter}`,
                { responseType: "arraybuffer" }
            );
            setPdfData(new Uint8Array(data));
            setLoading(false);
        } catch (e) {
            setLoading(false);
            showErrorToast("Something went wrong");
        }
    };

    useEffect(() => {
        if (isNum(analysis?.id)) {
            (async () => {
                await fetchPdf(analysis);
            })();
        }
    }, [analysis]);

    const getFilePluginInstance = getFilePlugin({
        fileNameGenerator: () => `${analysis.patient_name}_${analysis.modality}_report.pdf`,
    });

    const { DownloadButton } = getFilePluginInstance;

    const handlePrint = () => {
        const url = URL.createObjectURL(new Blob([pdfData!], { type: "application/pdf" }));
        const printWindow = window.open(url);
        if (printWindow) {
            printWindow.addEventListener("load", () => {
                printWindow.focus();
                printWindow.print();
            });
        }
    };

    return (
        <div
            style={{
                maxHeight: loading ? "300px" : "100vh",
                position: "relative",
                padding: loading ? "0" : "",
                overflow: "auto",
            }}
            className={classNames(loading ? "lg:300px" : "lg:100vh ")}
        >
            {loading ? (
                <div className="flex flex-col items-center justify-center">
                    <div className="spinner" />
                    <p className="text-gray-700 mt-4 text-center">We are getting the patient report...</p>
                </div>
            ) : (
                pdfData && (
                    <Worker workerUrl={"https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js"}>
                        <div className=" h-full w-full lg:relative">
                            <Viewer
                                fileUrl={URL.createObjectURL(new Blob([pdfData], { type: "application/pdf" }))}
                                plugins={[getFilePluginInstance]}
                            />
                            <div className="action-bflex absolute top-0 left-0 gap-2 mt-2 justify-center sm:justify-start">
                                <DownloadButton />
                                <button
                                    data-tooltip-id="print-pdf"
                                    data-tooltip-content="Print"
                                    className="text-black flex items-center justify-center ml-1.5 mt-5 rounded-md  hover:bg-gray-300"
                                    onClick={handlePrint}
                                >
                                    <IoPrintOutline size={20} />
                                    <Tooltip id="print-pdf" />
                                </button>
                            </div>
                        </div>
                    </Worker>
                )
            )}
        </div>
    );
};

export default PdfReportViewer;
