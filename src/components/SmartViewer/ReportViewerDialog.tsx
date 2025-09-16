import { Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition } from "@headlessui/react";
import React, { Fragment, useEffect, useState } from "react";
import closeIcon from "../../assets/svg/x-mark.svg";
import { ReportAnalysisTypes } from "@/types";
import PdfReportViewer from "./PdfReportViewer";
import { isNum } from "@/utils/utils";
import { initialAnalysisValues } from "@/types/ReportAnalysisTypes";

interface OwnProps {
  show: boolean;
  onClose: (action: "view" | "report-viewer" | "pdf-viewer") => void;
  reportAnalysis: ReportAnalysisTypes;
}

type Props = OwnProps;

const ReportViewerDialog: React.FC<Props> = ({ reportAnalysis, show, onClose }) => {
  const [headerFooter, setHeaderFooter] = useState(false);
  const [decision, setDecision] = useState(false);
  const [analysis, setAnalysis] = useState<ReportAnalysisTypes>(initialAnalysisValues);

  const handleDecision = (type: "no" | "yes") => {
    setDecision(true);
    if (type === "yes") {
      setHeaderFooter(true);
    } else {
      setHeaderFooter(false);
    }
  };

  const onCloseDialog = () => {
    onClose("pdf-viewer");
    setDecision(false);
  };

  useEffect(() => {
    if (isNum(reportAnalysis.id)) {
      setAnalysis(reportAnalysis);
    }
  }, [reportAnalysis]);

  return (
    <Transition show={show} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={() => onCloseDialog()}>
        <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />

        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center lg:p-4 text-center lg:items-center">
            <DialogPanel
              style={{ width: "90%"}}
              className="relative transform rounded-lg bg-white text-left shadow-xl lg:max-w-[50rem] transition-all lg:my-8 lg:w-[90%] "
            >
              <div className="bg-white px-4 py-2 lg:p-4 border-b-2">
                <div className="flex justify-between w-full items-center">
                  <DialogTitle as="h3" className="text-base font-semibold leading-6 text-gray-900">
                    Report Viewer
                  </DialogTitle>
                  <img
                    className="text-blue-500 w-5 cursor-pointer"
                    src={closeIcon}
                    onClick={() => onCloseDialog()}
                    alt="Close"
                  />
                </div>
              </div>
              <div className="w-full h-full flex flex-col gap-y-5 p-4">
                {decision ? (
                  <PdfReportViewer headerFooter={headerFooter} analysis={analysis} />
                ) : (
                  <ConfirmationDialog handleDecision={handleDecision} />
                )}
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ReportViewerDialog;

interface ConfirmationDialogProps {
  handleDecision: (type: "no" | "yes") => void;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({ handleDecision }) => {
  return (
    <div className="h-[300px] lg:h-[400px] flex flex-col items-center justify-center relative">
      <h1 className="text-gray-800 text-xl lg:text-2xl lg:text-3xl font-semibold text-center mb-4">
        Do you want Header and Footer in PDF?
      </h1>
      <div className="flex items-center gap-x-3 absolute bottom-5">
        <button
          onClick={() => handleDecision("yes")}
          className="px-4 py-2 rounded font-semibold text-white bg-blue-500 hover:bg-blue-600"
        >
          Yes
        </button>
        <button
          onClick={() => handleDecision("no")}
          className="px-4 py-2 rounded font-semibold text-white bg-red-500 hover:bg-red-600"
        >
          No
        </button>
      </div>
    </div>
  );
};
