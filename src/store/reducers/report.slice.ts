import {createSlice} from "@reduxjs/toolkit";

import {initialAnalysisValues} from "@/types/ReportAnalysisTypes";
import {DateType} from "react-tailwindcss-datepicker";

export type FilterTypes = {
  status: number | string;
  search:string;
  modality_id: number;
  test_type_id: number;
  radiologist_id: number;
  priority: string;
  results_type: string;
  branch_id: number;
  report_status: string;
  date: {
    startDate: DateType;
    endDate: DateType;
  };
  pagination: {
    pageIndex: number;
    pageSize: number;
  };
};

type ModalTypes = {
  showViewModal: boolean;
  showRadiologistModal: boolean;
  showPdfViewerModal: boolean;
  showShareModal: boolean;
  showChangeStatusModal: boolean;
  showCreateReportModal: boolean;
  showMultiModal: boolean;
  showConfirmModal: boolean;
  showChatModal : boolean
};

type StatisticsTypes = {
  total_report: number,
  completed_report: number,
  inprocess_report: number,
  pending_report: number,
}

const initialModalState: ModalTypes = {
  showViewModal: false,
  showRadiologistModal: false,
  showPdfViewerModal: false,
  showShareModal: false,
  showChangeStatusModal: false,
  showCreateReportModal: false,
  showMultiModal: false,
  showConfirmModal: false,
  showChatModal : false
};

const initialStatisticsValues:StatisticsTypes = {
  completed_report: 0,
  inprocess_report: 0,
  pending_report: 0,
  total_report: 0
}

export const initialReportFilters: FilterTypes = {
  status: "",
  search: "",
  modality_id: 0,
  test_type_id: 0,
  radiologist_id: 0,
  priority: "",
  results_type: "",
  branch_id: 0,
  report_status: "",
  date: {
    startDate: null,
    endDate: null,
  },
  pagination: {
    pageIndex: 0,
    pageSize: 10,
  },
};
const reportSlice = createSlice({
  name: "report",
  initialState: {
    loading: false,
    modal: initialModalState,
    report: initialAnalysisValues,
    reports: {
      total: 0,
      rows: [],
    },
    multiple_reports: [],
    images: [],
    filters: initialReportFilters,
    statistics: initialStatisticsValues,
    notifications : []
  },
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setReport: (state, action) => {
      Object.assign(state.report, action.payload);
    },
    setReports: (state, action) => {
      Object.assign(state.reports, action.payload);
    },
     setStatistics: (state, action) => {
      Object.assign(state.statistics, action.payload);
    },
    setMultipleReports: (state, action) => {
      Object.assign(state.multiple_reports, action.payload);
    },
    setImages: (state, action) => {
      Object.assign(state.images, action.payload);
    },
    setFilterState: (state, action) => {
      Object.assign(state.filters, action.payload);
    },
    setModalState: (state, action) => {
      const {key, value}: {key: keyof ModalTypes; value: any} = action.payload;
      state.modal[key] = value;
    },
    setNotifications: (state, action) => {
      state.notifications = action.payload;
    },
  },
});

export const {
  setReport,
  setImages,
  setLoading,
  setReports,
  setStatistics,
  setModalState,
  setFilterState,
  setMultipleReports,
  setNotifications
} = reportSlice.actions;

export default reportSlice.reducer;
