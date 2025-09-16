import React, { useEffect } from "react";
import Layout from "@/shared/Layout";
import logo from "../assets/logo.svg";

import TableView from "@/components/Home/TableView";
import ShareModal from "@/components/Home/ShareModal";
import CreateReportModal from "@/components/Home/CreateReportModal";
import MultipleReportsModal from "@/components/Home/MultipleReportsModal";
import ReportViewerDialog from "@/components/SmartViewer/ReportViewerDialog";
import useReport from "@/hooks/useReport";
import ChatModal from "@/components/Common/Chat/ChatModal";
import useSocket from "@/hooks/useSocket";
import { showSuccessToast } from "@/utils/notify";

const Home: React.FC = () => {
  const socket = useSocket()

  const { report, filters, statistics, syncData, modal, onClose, onPressActionBtn, onSubmitCreateReportWithPatient } = useReport();

  useEffect(() => {
    void (async () => {
      await syncData(filters, true);
    })();
  }, [filters]);

  useEffect(() => {
    if (socket) {
      socket.connect();

      socket.on("report-created", async ({patient_name}) => {
          await syncData(filters, false);
           showSuccessToast(
            `${patient_name} report was created!`,
            5000,
            "bottom-left",
          );
      });
      
      socket.on("console-patient-create-diagnostics",async ({patient_name})=>{
        await syncData(filters, false);
         showSuccessToast(
            `${patient_name} is added successfully`,
            5000,
            "bottom-left",
          );
      })

      socket.on("assign-radiologist",async () => {
          await syncData(filters, false);
      });

      socket.on("report-approved", async () => {
          await syncData(filters, false);
      })


      return () => {
        socket.off();
        socket.disconnect();
      };
    }
  }, [filters, socket]);

  return (
    <Layout>
      <div className="flex flex-row justify-between flex-nowrap overflow-x-auto mx-4 lg:mx-8 my-3 gap-4 lg:gap-5">
        <Box
          label="Total Reports"
          className="bg-indigo-50"
          color="text-indigo-800"
          number={statistics?.total_report}
        />
        <Box
          label="Completed"
          className="bg-green-50"
          color="text-green-800"
          number={statistics?.completed_report}
        />
        <Box
          label="In-Progress"
          className="bg-blue-50"
          color="text-blue-500"
          number={statistics?.inprocess_report}
        />
        <Box
          label="Pending Report"
          className="bg-amber-50"
          color="text-amber-500"
          number={statistics?.pending_report}
        />
      </div>
      <div className="mx-4 lg:mx-8">
        <TableView />
      </div>
      {modal.showPdfViewerModal && (
        <ReportViewerDialog
          show={modal.showPdfViewerModal}
          onClose={onClose}
          reportAnalysis={report}
        />
      )}
      {modal.showMultiModal && (
        <MultipleReportsModal
          show={modal.showMultiModal}
          report={report}
          onClose={onClose}
          onActionBtnPress={onPressActionBtn}
        />
      )}
      {modal.showShareModal && (
        <ShareModal
          show={modal.showShareModal}
          onClose={onClose}
          report={report}
        />
      )}
      {modal.showCreateReportModal && (
        <CreateReportModal
          show={modal.showCreateReportModal}
          onClose={onClose}
          onSubmit={onSubmitCreateReportWithPatient}
        />
      )}
      {
        modal.showChatModal && (
          <ChatModal onClose={onClose} open={modal.showChatModal} report={report} />
        )
      }
    </Layout>
  );
};

export default Home;

interface BoxProps {
  label?: string;
  number?: number;
  className: string;
  color: string;
  icon?: boolean;
}

const Box: React.FC<BoxProps> = ({
  icon = false,
  label,
  className,
  color,
  number,
}) => {
  return (
    <div
      className={`flex-1 min-w-[10rem] lg:min-w-[17rem] mb-2 h-[7.875rem] shadow-md rounded-xl flex flex-row justify-center items-center ${className}`}>
      <div className="">
        <div className="flex flex-col mt-2 items-center w-full justify-between">
          <h1 className={`text-3xl lg:text-4xl font-semibold ${color}`}>
            {number}
          </h1>
          <p className={`text-sm lg:text-base mt-auto font-normal ${color}`}>
            {label}
          </p>
          {icon && <img src={logo} width={28} height={28} alt="" />}
        </div>
      </div>
    </div>
  );
};
