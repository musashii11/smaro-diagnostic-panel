interface BranchTypes {
    estatus: number;
    id: number;
    branch_name: string;
    branch_type: string;
    branch_address: string;
    contact_no: string;
    email: string;
    timing: string;
    client_id: number;
    inserted_by: number;
    tin: string;
    business_licence: string;
    hipaa: string;
    regulatory_details: string;
    no_of_Img_machines: number;
    types_of_Img_equipmens: string;
    hours_of_peration: string;
    dicom_comp_of_Img_equip: string;
    info_on_pacs: string;
    Internet_con_details: string;
    res_time_exp_for_Img_analysis: string;
    avail_urgent_cases: number;
    reporting_formats: string;
    accreditation_info: string;
    radiologists_credentials: string;
    sec_measures_for_data_protection: string;
    access_control_mechanisms_data: string;
    disaster_recovery_plan: string;
    emr_system_used: string;
    com_proto_img_reports: string;
    billing_contact_info: string;
    comments: string;
    report_header: string;
    report_footer: string;
}


export type {
    BranchTypes,
}
