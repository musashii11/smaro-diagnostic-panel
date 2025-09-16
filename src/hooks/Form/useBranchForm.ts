import {useState} from "react";
import {BranchTypes} from "@/types";
import {FormikValues} from "formik";

export default function useBranchForm() {

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showStepTwoModal, setShowStepTwoModal] = useState(false)
    const [showStepThreeModal, setShowStepThreeModal] = useState(false);

    const [showMessageModal, setShowMessageModal] = useState(false)
    const [credentials, setCredentials] = useState({
        username: "",
        password: "",
    });
    const [showAvailabilityModal, setShowAvailabilityModal] = useState(false)
    const [showEditModal, setShowEditModal] = useState(false);
    const [showStepTwoEditModal, setShowStepTwoEditModal] = useState(false)
    const [showStepThreeEditModal, setShowStepThreeEditModal] = useState(false);

    const initialValues: BranchTypes = {
        id: 0,
        tin: "",
        email: "",
        hipaa: "",
        timing: "",
        estatus: 0,
        comments: "",
        client_id: 0,
        contact_no: "",
        branch_type: "",
        branch_name: "",
        inserted_by: 0,
        info_on_pacs: "",
        report_footer: "",
        report_header: "",
        branch_address: "",
        emr_system_used: "",
        business_licence: "",
        hours_of_peration: "",
        reporting_formats: "",
        regulatory_details: "",
        no_of_Img_machines: 0,
        avail_urgent_cases: 0,
        accreditation_info: "",
        Internet_con_details: "",
        billing_contact_info: "",
        com_proto_img_reports: "",
        types_of_Img_equipmens: "",
        disaster_recovery_plan: "",
        dicom_comp_of_Img_equip: "",
        radiologists_credentials: "",
        res_time_exp_for_Img_analysis: "",
        access_control_mechanisms_data: "",
        sec_measures_for_data_protection: "",
    }

    const [branch, setBranch] = useState<BranchTypes | FormikValues>(initialValues);

    const onPressActionBtn = (type: "create" | "edit" | "delete" | "change-status", item: any) => {

        if (type === "create") {
            setShowCreateModal(true);
        }
        if (type === "edit") {
            setBranch({...item})
            setShowEditModal(true);
        }
        if (type === "delete") {
            setShowAvailabilityModal(true);
        }
        if (type === "change-status") {
            setShowAvailabilityModal(true)
        }

    }

    // from step one to step two

    const goToStepTwo = (params: BranchTypes | FormikValues) => {
        setBranch({
            ...branch,
            ...params,
        });
        setShowCreateModal(false);
        setShowStepTwoModal(true);
    }

    // go from step two to step three

    const goToStepThree = (params: BranchTypes | FormikValues) => {
        setBranch({
            ...branch,
            ...params,
        });
        setShowStepTwoModal(false);
        setShowStepThreeModal(true);
    }

    // come back from step three to step two


    const goBackToStepTwo = (params: BranchTypes | FormikValues) => {
        setBranch({
            ...branch,
            ...params,
        });
        setShowStepThreeModal(false);
        setShowStepTwoModal(true);
    }


    // come back from step two to step one


    const goBackToStepOne = (params: BranchTypes | FormikValues) => {
        setBranch({
            ...branch,
            ...params,
        });
        setShowStepTwoModal(false);
        setShowCreateModal(true);
    }


    const goToEditStepOne = (params: BranchTypes | FormikValues) => {
        setBranch({
            ...params,
            ...branch,
        });
        setShowEditModal(true);
        setShowStepTwoEditModal(false);
    }

    const goToEditStepTwo = (params: BranchTypes | FormikValues) => {
        setBranch({
            ...branch,
            ...params,
        });
        setShowEditModal(false);
        setShowStepTwoEditModal(true);
    }

    const goToEditStepThree = (params: BranchTypes | FormikValues) => {
        setBranch({
            ...branch,
            ...params,
        });
        setShowStepTwoEditModal(false);
        setShowStepThreeEditModal(true);
    }

    return {
        branch,
        setBranch,
        credentials,
        goToStepTwo,
        initialValues,
        goToStepThree,
        showEditModal,
        setCredentials,
        goBackToStepOne,
        goBackToStepTwo,
        showCreateModal,
        goToEditStepOne,
        goToEditStepTwo,
        onPressActionBtn,
        setShowEditModal,
        showMessageModal,
        showStepTwoModal,
        goToEditStepThree,
        showStepThreeModal,
        setShowCreateModal,
        setShowStepTwoModal,
        setShowMessageModal,
        showStepTwoEditModal,
        showAvailabilityModal,
        setShowStepThreeModal,
        showStepThreeEditModal,
        setShowStepTwoEditModal,
        setShowAvailabilityModal,
        setShowStepThreeEditModal,
    }
}
