import {useState} from "react";
import {DoctorTypes} from "@/types";
import {FormikValues} from "formik";

export default function useDoctorForm() {
    const initialValues: DoctorTypes = {
        id: 0,
        client_id: 0,
        branch_id: 0,
        doctor_name: "",
        doctor_image: "",
        mobile: "",
        email: "",
        active_status_id: 0,
        medical_council_id: 0,
        medical_college_id: 0,
        medical_degree_id: 0,
        medical_degree_file: "",
        board_cert_file: "",
        gender: "",
        age: 0,
        experience: 0,
        address: "",
        city: "",
        state_id: 0,
        speciality_id: 0,
        hospital_id: "",
        estatus: 0,
        inserted_by: 0,
        inserted_time: "",
        pref_method: "",
        integration_EMR: "",
        patient_info_saved_type: "",
        data_protect_regulations: "",
        types_of_Img_services: "",
        specific_equirements: "",
        pref_com_channels: "",
        avail_for_consultation: "",
        report_delivery_time: "",
        feedback_mechanisms: "",
        avg_no_of_referrals: "",
        specialty_focus: "",
        comments: "",
        speciality: ""
    };
    const [doctor, setDoctor] = useState<DoctorTypes>(initialValues);

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showStepTwoModal, setShowStepTwoModal] = useState(false)
    const [showStepThreeModal, setShowStepThreeModal] = useState(false);

    const [showEditModal, setShowEditModal] = useState(false);
    const [showStepTwoEditModal, setShowStepTwoEditModal] = useState(false)
    const [showStepThreeEditModal, setShowStepThreeEditModal] = useState(false);

    // delete modal states
    const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);

    //create modal functions


    const goToStepTwo = (params: FormikValues | DoctorTypes) => {
        setDoctor({
            ...doctor,
            ...params,
        });
        setShowCreateModal(false);
        setShowStepTwoModal(true);
    }

    const goToStepThree = (params: FormikValues | DoctorTypes) => {
        setDoctor({
            ...doctor,
            ...params,
        });
        setShowStepTwoModal(false);
        setShowStepThreeModal(true);
    }


    // from step 3 to step 2

    const goBackToStepTwo = (params: FormikValues | DoctorTypes) => {

        setDoctor({
            ...doctor,
            ...params,
        });
        setShowStepThreeModal(false);
        setShowStepTwoModal(true);
    }

    // from step 2 to step 1

    const goBackToStepOne = (params: FormikValues | DoctorTypes) => {
        setDoctor({
            ...doctor,
            ...params,
        });
        setShowStepTwoModal(false);
        setShowCreateModal(true);

    }


    const goToEditStepTwo = (params: FormikValues | DoctorTypes) => {
        setDoctor({
            ...doctor,
            ...params,
        });
        setShowEditModal(false);
        setShowStepTwoEditModal(true);
    }

    const goToEditStepThree = (params: FormikValues | DoctorTypes) => {
        setDoctor({
            ...doctor,
            ...params,
        });
        setShowStepTwoEditModal(false);
        setShowStepThreeEditModal(true);
    }

    // go back to edit step 3 to 2

    const goBackToEditStepTwo = (params: FormikValues | DoctorTypes) => {
        setDoctor({
            ...doctor,
            ...params,
        });
        setShowStepThreeEditModal(false);
        setShowStepTwoEditModal(true);

    }


    // go back to edit step 2 to 1

    const goBackToEditStepOne = (params: FormikValues | DoctorTypes) => {
        setDoctor({
            ...doctor,
            ...params,
        });
        setShowStepTwoEditModal(false);
        setShowEditModal(true);
    }


    const onPressActionBtn = (action: "create" | "edit" | "delete" | "change-status", item: DoctorTypes) => {

        if (item !== undefined && item !== null) {

            setDoctor(item);
        }
        if (action === "create") {
            setShowCreateModal(true);
        }
        if (action === "edit") {
            setShowEditModal(true);
        }
        if (action === "change-status") {
            setShowAvailabilityModal(true);
        }
    }


    const onClose = (type: "create" | "edit" | "delete" | "change-status") => {
        setDoctor(initialValues);
        if (type === "create") {
            setShowCreateModal(false);
            setShowStepTwoModal(false);
            setShowStepThreeModal(false);
        }
        if (type === "edit") {
            setShowEditModal(false);
            setShowStepTwoEditModal(false);
            setShowStepThreeEditModal(false);
        }
        if (type === "change-status") {
            setShowAvailabilityModal(false);
        }

    }


    return {
        initialValues,
        doctor,
        setDoctor,
        showCreateModal,
        setShowCreateModal,
        showStepTwoModal,
        setShowStepTwoModal,
        showStepThreeModal,
        setShowStepThreeModal,
        showEditModal,
        setShowEditModal,
        showStepTwoEditModal,
        setShowStepTwoEditModal,
        showStepThreeEditModal,
        setShowStepThreeEditModal,
        goToStepTwo,
        goToStepThree,
        goToEditStepTwo,
        goToEditStepThree,
        onClose,
        goBackToStepTwo,
        goBackToStepOne,
        goBackToEditStepTwo,
        onPressActionBtn,
        goBackToEditStepOne,
        setShowAvailabilityModal,
        showAvailabilityModal,
    }
}
