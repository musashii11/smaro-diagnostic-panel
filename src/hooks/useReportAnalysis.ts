import {useState} from "react";
import {ReportAnalysisTypes} from "@/types";
import {initialAnalysisValues} from "@/types/ReportAnalysisTypes";
import {useNavigate} from "react-router-dom";
import {showErrorToast, showSuccessToast} from "@/utils/notify";
import {isNum, isStr} from "@/utils/utils";
import {api} from "@/api/api";
import useAuth from "@/hooks/useAuth";
import {PaginationState} from "@tanstack/react-table";

export default function useReportAnalysis() {
  const navigate = useNavigate();
  const {user} = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [statistics, setStatistics] = useState({
    total_report: 0,
    completed_report: 0,
    inprocess_report: 0,
    pending_report: 0,
  });
  const [reports, setReports] = useState<ReportAnalysisTypes[]>([]);

  const [reportAnalysis, setReportAnalysis] = useState<ReportAnalysisTypes>(
    initialAnalysisValues,
  );
  const [showPdfViewerModal, setShowPdfViewerModal] = useState(false);
  const [showCreateReportModal, setShowCreateReportModal] = useState(false);
  const [showMultiReportModal, setShowMultiReportModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  const fetchStatics = async () => {
    if (!isNum(user.client_id) || !isNum(user.client_branch_id)) {
      return;
    }
    const {status: apiStatus, data: apiData} = await api.get(
      `${api.endpoints.dashboard.preview}/?cid=${user.client_id}&bid=${user.client_branch_id}`,
      {},
    );
    if (apiStatus === 200) {
      const {statusCode, data} = apiData;
      if (statusCode === 200) {
        setStatistics(data);
      }
    }
  };
  const fetchRecentReport = async (branchId: number) => {
    if (!isNum(branchId)) {
      return;
    }
    const {status: apiStatus, data: apiData} = await api.get(
      api.endpoints.report.get_by_branch_id + "/" + branchId,
      {},
    );
    if (apiStatus === 200) {
      const {statusCode, data} = apiData;
      if (statusCode === 200) {
        setReports(data);
      }
    }
  };

  const loadData = async () => {
    setIsLoading(true);
    await fetchStatics();
    await fetchRecentReport(user.client_branch_id);
    setIsLoading(false);
  };

  const onPressActionBtn = (
    action:
      | "view"
      | "report-viewer"
      | "pdf-viewer"
      | "show-multi-modal"
      | "show-share-modal"
      | "show-create-report-modal",
    row: ReportAnalysisTypes | null,
  ) => {
    if (row !== undefined && row !== null) {
      setReportAnalysis(row);
    }
    if (action === "show-multi-modal") {
      setShowMultiReportModal(true);
    }
    if (action === "pdf-viewer") {
      setShowPdfViewerModal(true);
    }
    if (action === "report-viewer") {
      if (row !== undefined && row !== null) {
        navigate("/patient-report-view/" + row.id, {
          state: {
            analysis: row,
          },
        });
      }
    }
    if (action === "show-share-modal") {
      setShowShareModal(true);
    }
    if (action === "show-create-report-modal") {
      setShowCreateReportModal(true);
    }
  };

  const onClose = (
    action:
      | "view"
      | "report-viewer"
      | "pdf-viewer"
      | "show-multi-modal"
      | "show-share-modal"
      | "show-create-report-modal",
  ) => {
    setReportAnalysis(initialAnalysisValues);
    if (action === "show-multi-modal") {
      setShowMultiReportModal(false);
    }
    if (action === "pdf-viewer") {
      setShowPdfViewerModal(false);
    }
    if (action === "show-multi-modal") {
      setShowMultiReportModal(false);
    }
    if (action === "show-share-modal") {
      setShowShareModal(false);
    }
    if (action === "show-create-report-modal") {
      setShowCreateReportModal(false);
    }
  };

  const onSubmitCreateReportWithPatient = async (
    params: ReportAnalysisTypes,
  ) => {
    try {
      if (!isStr(params.patient_name)) {
        showErrorToast("Invalid patient name");
      }
      if (!isNum(params.age)) {
        showErrorToast("Invalid patient age");
      }
      if (!isStr(params.gender)) {
        showErrorToast("Invalid patient gender");
      }
      setIsLoading(true);
      const formData = JSON.stringify(params);
      const headers = {
        "Content-Type": "application/json",
      };
      const {status: apiStatus, data: apiData} = await api.post(
        api.endpoints.report.create_report_with_patient,
        formData,
        headers,
      );
      if (apiStatus === 200) {
        setIsLoading(false);
        const {statusCode, message, error} = apiData;
        if (statusCode === 200) {
          setShowCreateReportModal(false);
          showSuccessToast(message);
          await loadData();
        } else {
          showErrorToast(error);
        }
      }
    } catch (e) {
      setIsLoading(false);
      showErrorToast("Something went wrong,please try again");
    }
  };

  return {
    reports,
    onClose,
    loadData,
    isLoading,
    statistics,
    pagination,
    setPagination,
    showShareModal,
    reportAnalysis,
    onPressActionBtn,
    setReportAnalysis,
    showPdfViewerModal,
    showMultiReportModal,
    setShowPdfViewerModal,
    showCreateReportModal,
    onSubmitCreateReportWithPatient,
  };
}
