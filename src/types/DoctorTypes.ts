interface DoctorTypes {
    id: number;
    client_id: 0,
    branch_id: 0,
    doctor_name: string;
    doctor_image: string;
    mobile: string;
    email: string;
    active_status_id: number;
    medical_degree_id: number;
    medical_degree_file: string;
    medical_council_id: number;
    medical_college_id: number;
    board_cert_file: string;
    gender: string;
    age: number;
    experience: number;
    address: string;
    city: string;
    state_id: number;
    speciality_id: number;
    speciality: string;
    hospital_id: string;
    estatus: number;
    inserted_by: number;
    inserted_time: string;
    pref_method: string;
    integration_EMR: string;
    patient_info_saved_type: string;
    data_protect_regulations: string;
    types_of_Img_services: string;
    specific_equirements: string;
    pref_com_channels: string;
    avail_for_consultation: string;
    report_delivery_time: string;
    feedback_mechanisms: string;
    avg_no_of_referrals: string;
    specialty_focus: string;
    comments: string;
}

export type {DoctorTypes}
