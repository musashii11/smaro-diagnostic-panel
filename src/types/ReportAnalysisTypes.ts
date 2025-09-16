interface AnalysisTypes {
  template_id: number;
  patient_report_id: number;
  report_template: string;
  report_status: string;
  radiologist_id: number;
  radiologist_name: string;
  assigned_by: number;
  patient_name: string;
  gender: string;
  dob: string;
  registration_date?: any;
  updated_time?: any;
  assigned_time?: Date;
}

export interface ReportTypes {
  id: number; // patient report table id
  is_parent: number;
  report_title: string;
  PatientID: string;
  report_type: string;
  branch_name: string;
  referral_doctor: string;
  report_analysis_id: number; // patient report table analysis id
  address: string;
  patient_email: string;
  patient_mobile: string;
  age: number;
  ref_code: string;
  patient_id: number;
  patient_study_id: string;
  techniques: string;
  clinical_history: string | null;
  clinical_history_file: string | null;
  results_type: string;
  doctor_id: number;
  hospital_id: number;
  client_login_id: number;
  client_id: number;
  branch_id: number;
  doctor_name: string | null;
  modality: string;
  short_code: string;
  modality_id: number;
  test_type_id: number;
  test_type: string;
  report_status: string;
  clinical_history_count: number;
  priority_type: string;
  patient_study_instance_id: string;
  inserted_time: string;
  estatus: number;
  study_deleted_at: Date | null;
  images : string[];
  template: {
    label: string;
    value: number;
    template: string;
    modality_id: string;
  };
  approved : number
}

export const initialAnalysisValues: ReportAnalysisTypes = {
  PatientID: "",
  referral_doctor: "",
  template_id: 0,
  template: {
    template: "",
    label: "",
    modality_id: "",
    value: 0,
  },
  branch_name: "",
  radiologist_name: "",
  assigned_time: undefined,
  registration_date: undefined,
  report_type: "",
  updated_time: undefined,
  report_analysis_id: 0,
  short_code: "",
  assigned_by: 0,
  report_template: "",
  address: "",
  client_login_id: 0,
  client_id: 0,
  branch_id: 0,
  clinical_history: "",
  clinical_history_count: 0,
  clinical_history_file: "",
  dob: "",
  age: 0,
  doctor_id: 0,
  doctor_name: "",
  estatus: 0,
  gender: "",
  hospital_id: 0,
  id: 0,
  inserted_time: "",
  patient_email: "",
  patient_id: 0,
  patient_mobile: "",
  patient_name: "",
  patient_report_id: 0,
  patient_study_id: "",
  patient_study_instance_id: "",
  priority_type: "",
  radiologist_id: 0,
  ref_code: "",
  report_status: "",
  results_type: "",
  techniques: "",
  modality: "",
  modality_id: 0,
  test_type: "",
  test_type_id: 0,
  report_title: "",
  is_parent: 0,
  study_deleted_at: null,
  images : [],
  approved : 0
};

export type ReportAnalysisTypes = AnalysisTypes & ReportTypes;
