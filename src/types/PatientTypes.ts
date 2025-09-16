export interface PatientTypes {
  id: number;
  PatientID: string;
  client_id: number;
  branch_id: number;
  patient_name: string;
  patient_mobile: string;
  patient_email: string;
  dob: Date | null;
  age: number;
  gender: string;
  address: string;
  estatus: number;
  inserted_time: string;
  total_report_count: number;
}
export const initialPatientValues: PatientTypes = {
  PatientID: "",
  address: "",
  age: 0,
  branch_id: 0,
  client_id: 0,
  total_report_count: 0,
  dob: null,
  estatus: 0,
  gender: "",
  id: 0,
  inserted_time: "",
  patient_email: "",
  patient_mobile: "",
  patient_name: "",
};