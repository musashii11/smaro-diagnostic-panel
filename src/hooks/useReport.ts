import {useSelector} from "react-redux";
import {useNavigate} from "react-router-dom";

import {api} from "@/api/api";
import useAuth from "@/hooks/useAuth";
import {isNum, isStr} from "@/utils/utils";
import {RootStateProps} from "@/store/store";

import {ReportAnalysisTypes} from "@/types";

import useDispatchAction from "@/hooks/useDispatchAction";
import {showErrorToast, showSuccessToast} from "@/utils/notify";
import {
    setReport,
    setReports,
    setLoading,
    setModalState,
    setStatistics,
    FilterTypes, setMultipleReports
} from "@/store/reducers/report.slice";
import { initialAnalysisValues } from "@/types/ReportAnalysisTypes";

export default function useReport() {
    const navigate = useNavigate();
    const dispatch = useDispatchAction();
    const {user} = useAuth();
  const {modal,loading,reports,report,filters,statistics,multiple_reports} = useSelector((state:RootStateProps)=>state.report);
  const fetchReports = async (params:FilterTypes,isRefresh:boolean) => {
            if(!isNum(user?.client_branch_id))
            {
                return;
            }
            const branchId = user?.client_branch_id;
            try {
              if (isRefresh) {
                dispatch(setLoading(true));
              }

             const headers = {
                "Content-Type": "application/json",
              };

              const formData = JSON.stringify({
                ...params,
                search: filters.search?.length > 3 ? filters.search : "",
              });

                const {status: apiStatus, data: apiData} = await api.post(
                  api.endpoints.report.get_by_branch_id + "/" + branchId,
                  formData,
                  headers,
                );
                if (apiStatus === 200) {
                    dispatch(setLoading(false));
                  const {statusCode, data} = apiData;
                  if (statusCode === 200) {
                    dispatch(setReports(data));
                  }
                  else {
                    dispatch(setReports({rows:[],total:0}));
                    dispatch(setLoading(false));
                  }
                }
                else {
                    dispatch(setReports({rows:[],total:0}));
                    dispatch(setLoading(false));
                }
            }catch (e) {
                dispatch(setReports({rows:[],total:0}));
                dispatch(setLoading(false));
            }
  }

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
        dispatch(setStatistics(data));
      }
    }
  };

const syncData = async (filterParams:FilterTypes,isRefresh:boolean) => {
    dispatch(setLoading(true));
    await fetchStatics();
    await fetchReports(filterParams,isRefresh);
    dispatch(setLoading(false));
  };

  const getSingleReport = async () => {

  }

  type BtnActionTypes =
      | "view"
      | "report-viewer"
      | "pacs-report-viewer"
      | "pdf-viewer"
      | "show-multi-modal"
      | "show-share-modal"
      | "show-create-report-modal"
      | "chat-box";

const onPressActionBtn = (
    action:BtnActionTypes,
    row: ReportAnalysisTypes | null,
  ) => {
    if (row !== undefined && row !== null) {
     dispatch(setReport(row));
    }
    if (action === "show-multi-modal") {
      dispatch(setModalState({"key":"showMultiModal",value: true}));
    }
    if (action === "pdf-viewer") {
      dispatch(setModalState({"key":"showPdfViewerModal",value: true}));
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
    if (action == "pacs-report-viewer"){
      navigate("/pacs-report-view/" + row?.id, {
        state: {
          analysis : row,
        }
      })
    }
    if (action === "show-share-modal") {
      dispatch(setModalState({key: "showShareModal",value: true}));
    }
    if (action === "show-create-report-modal") {
        dispatch(setModalState({key: "showCreateReportModal",value: true}));
    }
    if(action === "chat-box"){
      dispatch(setModalState({key: "showChatModal", value: true}));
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
       dispatch(setLoading(true));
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
         dispatch(setLoading(false));
        const {statusCode, message, error} = apiData;
        if (statusCode === 200) {

          dispatch(setModalState({key: "showCreateReportModal",value: false}));
          showSuccessToast(message);
          //await loadData();
        } else {
          showErrorToast(error);
        }
      }
    } catch (e) {
       dispatch(setLoading(false));
      showErrorToast("Something went wrong,please try again");
    }
  };

  const fetchMultipleReports = async (report_id: number) => {
    if (!isNum(report_id)) {
      showErrorToast("Invalid Report Id");
      return;
    }
    try {
      const {status: apiStatus, data: apiData} = await api.get(
        api.endpoints.report.get_multiple_reports + "/" + report_id,
        {},
      );
      if (apiStatus === 200) {
        const {statusCode, data} = apiData;
        if (statusCode === 200) {
          dispatch(setMultipleReports(data))
        } else {
             dispatch(setMultipleReports([]))
        }
      }
    } catch (e) {
       dispatch(setMultipleReports([]))
    }
  };

    const onClose = (
    action:
      | "view"
      | "report-viewer"
      | "pdf-viewer"
      | "show-multi-modal"
      | "show-share-modal"
      | "show-create-report-modal"
      | "chat-box"
  ) => {
    setReport(initialAnalysisValues);
    if (action === "show-multi-modal") {
      dispatch(setModalState({key:"showMultiModal",value:false}));
    }
    if (action === "pdf-viewer") {
       dispatch(setModalState({key:"showPdfViewerModal",value:false}));
    }
    if (action === "show-multi-modal") {
      dispatch(setModalState({key:"showMultiModal",value:false}));
    }
    if (action === "show-share-modal") {
      dispatch(setModalState({key:"showShareModal",value:false}));
    }
    if (action === "show-create-report-modal") {
      dispatch(setModalState({key:"showCreateReportModal",value:false}));
    }
    if(action === "chat-box"){
      dispatch(setModalState({key: "showChatModal", value: false}));
    }
  };

  return {
      modal,
      report,
      onClose,
      loading,
      reports,
      filters,
      syncData,
      statistics,
      fetchReports,
      getSingleReport,
      multiple_reports,
      onPressActionBtn,
      fetchMultipleReports,
      onSubmitCreateReportWithPatient
  }
}