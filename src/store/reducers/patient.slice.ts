import {DateType} from "react-tailwindcss-datepicker";
import {createSlice} from "@reduxjs/toolkit";
import {initialPatientValues, PatientTypes} from "@/types/PatientTypes";

type ModalTypes = {
  showCreateModal: boolean;
  showEditModal: boolean;
  showDeleteModal: boolean;
  showViewModal: boolean;
  showAvailabilityModal: boolean;
};

const initialModalState: ModalTypes = {
  showCreateModal: false,
  showEditModal: false,
  showDeleteModal: false,
  showViewModal: false,
  showAvailabilityModal: false,
};

export type PatientFilterTypes = {
  status: number | string;
  search: string;
  branch_id: number;
  date: {
    startDate: DateType;
    endDate: DateType;
  };
  pagination: {
    pageIndex: number;
    pageSize: number;
  };
};

export const initialPatientFilters: PatientFilterTypes = {
  status: "",
  search: "",
  branch_id: 0,
  date: {
    startDate: null,
    endDate: null,
  },
  pagination: {
    pageIndex: 0,
    pageSize: 15,
  },
};

type PatientStateType = {
  loading: boolean;
  patient: PatientTypes;
  patients: {
    total: number;
    rows: PatientTypes[];
  };
  modal: ModalTypes;
  filters: PatientFilterTypes;
};

const initialPatientState: PatientStateType = {
  loading: false,
  patients: {
    total: 0,
    rows: [],
  },
  patient: initialPatientValues,
  modal: initialModalState,
  filters: initialPatientFilters,
};

const patientSlice = createSlice({
  name: "patient",
  initialState: initialPatientState,
  reducers: {
    setPatient: (state, action) => {
      Object.assign(state.patient, action.payload);
    },
    setPatients: (state, action) => {
      Object.assign(state.patients, action.payload);
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setModalState: (state, action) => {
      const {key, value}: {key: keyof ModalTypes; value: any} = action.payload;
      state.modal[key] = value;
    },
    setFilterState: (state, action) => {
      state.filters = {
        ...state.filters,
        ...action.payload,
      };
    },
  },
});

export const {
  setPatient,
  setPatients,
  setLoading,
  setModalState,
  setFilterState,
} = patientSlice.actions;

export default patientSlice.reducer;
