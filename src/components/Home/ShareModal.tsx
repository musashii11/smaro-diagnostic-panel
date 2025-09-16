import React, { Fragment, useRef } from "react";
import "@/components/Home/TableView.css";
import { showSuccessToast } from "@/utils/notify";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
  Transition,
} from "@headlessui/react";
import closeIcon from "@/assets/svg/x-mark.svg";
import {
  EmailShareButton,
  FacebookShareButton,
  RedditShareButton,
  TelegramShareButton,
  TwitterShareButton,
  WhatsappShareButton,
  EmailIcon,
  FacebookIcon,
  RedditIcon,
  TelegramIcon,
  XIcon,
  WhatsappIcon,
} from "react-share";
import { ReportAnalysisTypes } from "@/types";

interface OwnProps {
  show: boolean;
  report: ReportAnalysisTypes;
  onClose: (
    action: "view" | "report-viewer" | "pdf-viewer" | "show-multi-modal" | "show-share-modal",
  ) => void;
}

type Props = OwnProps;

const ShareModal: React.FC<Props> = ({
  report,
  show,
  onClose,
}) => {
  const cancelButtonRef = useRef(null);
  const ohif_url = `${import.meta.env.VITE_OHIF_SERVER_URL}/viewer?StudyInstanceUIDs=${report.patient_study_instance_id}`;
  const copyToClipboard = () => {
    navigator.clipboard.writeText(ohif_url);
    showSuccessToast("Link copied to clipboard");
  };

  return (
    <Transition show={show} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-10"
        initialFocus={cancelButtonRef}
        onClose={() => onClose("show-share-modal")}
      >
        <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center lg:p-0">
            <DialogPanel
              className="relative flex flex-col transform rounded bg-white text-left shadow-xl transition-all w-full max-w-lg lg:my-8 p-4 lg:p-6 "
            >
              <div className="bg-white rounded-t px-4 py-3 lg:py-4 border-b-2">
                <div className="flex justify-between items-center">
                  <DialogTitle
                    as="h3"
                    className="text-base font-semibold leading-6 text-gray-900"
                  >
                    Share Viewer Link
                  </DialogTitle>
                  <img
                    className="w-6 cursor-pointer"
                    src={closeIcon}
                    onClick={() => onClose("show-share-modal")}
                    alt=""
                  />
                </div>
              </div>
              <div className="w-full relative overflow-x-auto p-4">
                <div className="flex flex-col lg:flex-row lg:items-center mb-4 lg:mb-6">
                  <label className="bg-gray-100 p-2 rounded text-gray-700 overflow-x-auto whitespace-nowrap text-ellipsis  lg:w-4/5 mb-2 lg:mb-0 lg:mr-2 h-12  flex items-center">
                    {ohif_url}
                  </label>
                  <button
                    onClick={copyToClipboard}
                    className="bg-blue-500 hover:bg-blue-700 min-w-max text-white font-bold py-1 px-2 rounded"
                  >
                    Copy Link
                  </button>
                </div>

                <div className="mb-3 text-center lg:text-left">
                  <span style={{ color: "#6C757D" }}> Send via ...</span>
                </div>

                <div className="flex flex-wrap items-center justify-center lg:justify-start space-x-2 space-y-2">
                  <EmailShareButton url={ohif_url}>
                    <EmailIcon size={32} round />
                  </EmailShareButton>
                  <FacebookShareButton url={ohif_url}>
                    <FacebookIcon size={32} round />
                  </FacebookShareButton>
                  <RedditShareButton url={ohif_url}>
                    <RedditIcon size={32} round />
                  </RedditShareButton>
                  <TelegramShareButton url={ohif_url}>
                    <TelegramIcon size={32} round />
                  </TelegramShareButton>
                  <TwitterShareButton url={ohif_url}>
                    <XIcon size={32} round />
                  </TwitterShareButton>
                  <WhatsappShareButton url={ohif_url}>
                    <WhatsappIcon size={32} round />
                  </WhatsappShareButton>
                </div>
              </div>
              <div className="border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center p-2">
                <button
                  onClick={() => onClose("show-share-modal")}
                  className="bg-[#6C757D] rounded-[4px] text-base font-semibold p-1"
                >
                  Cancel
                </button>
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ShareModal;
