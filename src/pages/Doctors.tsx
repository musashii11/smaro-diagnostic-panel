import React, {useEffect, useState} from "react";

import Layout from "@/shared/Layout";
import TableView from "@/components/Doctor/TableView";
import CreateModal from "@/components/Doctor/Create/CreateModal";
import StepTwoModal from "@/components/Doctor/Create/StepTwoModal";
import StepThreeModal from "@/components/Doctor/Create/StepThreeModal";

import EditModal from "@/components/Doctor/Edit/EditModal";
import StepTwoEditModal from "@/components/Doctor/Edit/StepTwoEditModal";
import StepThreeEditModal from "@/components/Doctor/Edit/StepThreeEditModal";
import {FormikValues} from "formik";
import {DoctorTypes} from "@/types";
import {api} from "@/api/api";
import {showErrorToast, showSuccessToast} from "@/utils/notify";
import useDoctorForm from "@/hooks/Form/useDoctorForm";
import useAuth from "@/hooks/useAuth";
import AvailabilityModal from "@/components/Common/AvailabilityModal";
import {generatePassword, isNum} from "@/utils/utils";

const Doctors: React.FC = () => {
    const {user} = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [referralDoctors, setReferralDoctors] = useState<DoctorTypes[]>([]);

    const {
        doctor,
        setDoctor,
        showCreateModal,
        setShowCreateModal,
        showStepTwoModal,
        showStepThreeModal,
        showEditModal,
        setShowEditModal,
        showStepTwoEditModal,
        showStepThreeEditModal,
        goToStepTwo,
        goToStepThree,
        goToEditStepTwo,
        goToEditStepThree,
        goBackToStepTwo,
        goBackToStepOne,
        goBackToEditStepTwo,
        goBackToEditStepOne,
        onClose,
        onPressActionBtn,
        showAvailabilityModal,
        setShowAvailabilityModal,

    } = useDoctorForm();


    const fetchDoctorsByBranchId = async (id: number) => {
        try {
            if (!id) {
                showErrorToast("Invalid Branch Id");
                return;
            }
            setIsLoading(true);
            const {
                status: apiStatus,
                data: apiData
            } = await api.get(api.endpoints.doctors.getByBranchId + "/" + id, {});
            if (apiStatus === 200) {
                setIsLoading(false);
                const {statusCode, data} = apiData;
                if (statusCode === 200) {
                    setReferralDoctors(data);
                }
            }
        } catch (e) {
            setIsLoading(false);
        }
    }

    const onSubmitForm = async (values: DoctorTypes | FormikValues) => {

        if (!values.client_id) {
            return showErrorToast("Invalid Client ID");
        }
        if (!values.branch_id) {
            return showErrorToast("Invalid Branch ID");
        }

        const params = {
            client_id: values.client_id,
            branch_id: values.branch_id,
            doctor_name: values.doctor_name,
            doctor_image: values.doctor_image,
            mobile: values.mobile,
            password: generatePassword(8),
            email: values.email,
            active_status_id: values.active_status_id,
            medical_degree_id: values.medical_degree_id,
            medical_college_id: values.medical_college_id,
            medical_council_id: values.medical_council_id,
            medical_degree_file: values.medical_degree_file,
            board_cert_file: values.board_cert_file,
            gender: values.gender,
            age: Number(values.age),
            experience: Number(values.experience),
            address: values.address,
            city: values.city,
            state_id: values.state_id,
            speciality_id: values.speciality_id,
            hospital_id: values.hospital_id,
            inserted_by: user.id,
            pref_method: values.pref_method,
            integration_EMR: values.integration_EMR,
            patient_info_saved_type: values.patient_info_saved_type,
            data_protect_regulations: values.data_protect_regulations,
            types_of_Img_services: values.types_of_Img_services,
            specific_equirements: values.specific_equirements,
            pref_com_channels: values.pref_com_channels,
            avail_for_consultation: values.avail_for_consultation,
            report_delivery_time: values.report_delivery_time,
            feedback_mechanisms: values.feedback_mechanisms,
            avg_no_of_referrals: Number(values.avg_no_of_referrals),
            specialty_focus: values.specialty_focus,
            comments: values.comments
        };
        if (!user?.id) {
            showErrorToast("Invalid User Id");
            return;
        }
        try {
            setIsLoading(true);
            const headers = {
                "Content-Type": "application/json",
            }
            const {
                status: apiStatus,
                data: apiData
            } = await api.post(api.endpoints.doctors.create, JSON.stringify(params), headers);
            if (apiStatus === 200) {
                setIsLoading(false);
                const {statusCode, error} = apiData;
                if (statusCode === 200) {
                    await fetchDoctorsByBranchId(user?.client_branch_id);
                    onClose("create");
                    showSuccessToast("Doctor's record added successfully.");
                } else {
                    showErrorToast(error);
                }
            }
        } catch (e) {
            setIsLoading(false);
            showErrorToast("Something went wrong,please try in sometime");
        }
    }


    const onSubmitEditForm = async (values: DoctorTypes | FormikValues) => {
        if (!values.client_id) {
            return showErrorToast("Invalid Client ID");
        }
        if (!values.branch_id) {
            return showErrorToast("Invalid Branch ID");
        }

        const params = {
            id: values.id,
            client_id: values.client_id,
            branch_id: values.branch_id,
            doctor_name: values.doctor_name,
            doctor_image: values.doctor_image,
            mobile: values.mobile,
            password: generatePassword(8),
            email: values.email,
            active_status_id: values.active_status_id,
            medical_degree_id: values.medical_degree_id,
            medical_college_id: values.medical_college_id,
            medical_council_id: values.medical_council_id,
            medical_degree_file: values.medical_degree_file,
            board_cert_file: values.board_cert_file,
            gender: values.gender,
            age: Number(values.age),
            experience: Number(values.experience),
            address: values.address,
            city: values.city,
            state_id: values.state_id,
            speciality_id: values.speciality_id,
            hospital_id: values.hospital_id,
            inserted_by: user.id,
            pref_method: values.pref_method,
            integration_EMR: values.integration_EMR,
            patient_info_saved_type: values.patient_info_saved_type,
            data_protect_regulations: values.data_protect_regulations,
            types_of_Img_services: values.types_of_Img_services,
            specific_equirements: values.specific_equirements,
            pref_com_channels: values.pref_com_channels,
            avail_for_consultation: values.avail_for_consultation,
            report_delivery_time: values.report_delivery_time,
            feedback_mechanisms: values.feedback_mechanisms,
            avg_no_of_referrals: Number(values.avg_no_of_referrals),
            specialty_focus: values.specialty_focus,
            comments: values.comments
        };
        if (!params.id) {
            showErrorToast("Invalid Id");
            return;
        }
        if (!user?.id) {
            showErrorToast("Invalid User Id");
            return;
        }
        try {
            setIsLoading(true);
            const API_URL = `${api.endpoints.doctors.update}/${params.id}`;
            const headers = {
                "Content-Type": "application/json",
            }
            const {status: apiStatus, data: apiData} = await api.put(API_URL, JSON.stringify(params), headers);
            if (apiStatus === 200) {
                setIsLoading(false);
                const {statusCode, message, error} = apiData;
                if (statusCode === 200) {
                    showSuccessToast(message);
                    await fetchDoctorsByBranchId(user?.client_branch_id);
                    onClose("edit");
                } else {
                    showErrorToast(error);
                }
            }
        } catch (e) {
            setIsLoading(false);
            showErrorToast("Something went wrong,please try in sometime");
        }
    }

    const onChangeStatus = async (values: DoctorTypes | FormikValues) => {
        let params = {
            ...doctor,
            ...values,
        };
        if (!params.id) {
            showErrorToast("Invalid Id");
            return;
        }
        try {
            setIsLoading(true);
            const headers = {
                "Content-Type": "application/json",
            }
            params = {
                ...params,
                estatus: params.estatus === 1 ? 0 : 1,
            }
            const {
                status: apiStatus,
                data: apiData
            } = await api.post(api.endpoints.doctors.changeStatus, JSON.stringify(params), headers);
            if (apiStatus === 200) {
                setIsLoading(false);
                const {statusCode, message, error} = apiData;
                if (statusCode === 200) {
                    showSuccessToast(message);
                    await fetchDoctorsByBranchId(user?.client_branch_id);
                    onClose("change-status");
                } else {
                    showErrorToast(error);
                }
            }
        } catch (e) {
            setIsLoading(false);
            showErrorToast("Something went wrong,please try in sometime");
        }

    }

    useEffect(() => {
        if (isNum(user?.client_branch_id)) {
            void (async () => {
                await fetchDoctorsByBranchId(user?.client_branch_id);
            })();
        }
    }, [user?.client_branch_id]);

    return (
        <Layout isLoading={isLoading}>
            <div>
                <TableView
                    list={referralDoctors}
                    doctor={doctor}
                    setDoctor={setDoctor}
                    setShowCreateModal={setShowCreateModal}
                    onActionBtnPress={onPressActionBtn}
                />
            </div>
            {
                showCreateModal && <CreateModal
                    doctor={doctor}
                    show={showCreateModal}
                    setShow={setShowCreateModal}
                    goToNext={goToStepTwo}
                    onClose={onClose}
                />
            }
            {
                showStepTwoModal && <StepTwoModal
                    show={showStepTwoModal}
                    doctor={doctor}
                    goToNext={goToStepThree}
                    goBack={goBackToStepOne}
                    onClose={onClose}
                />
            }
            {
                showStepThreeModal && <StepThreeModal
                    show={showStepThreeModal}
                    doctor={doctor}
                    onSubmit={onSubmitForm}
                    goBack={goBackToStepTwo}
                    onClose={onClose}
                />
            }

            {
                showEditModal && <EditModal
                    doctor={doctor}
                    show={showEditModal}
                    setShow={setShowEditModal}
                    goToNext={goToEditStepTwo}
                    onClose={onClose}
                />
            }
            {
                showStepTwoEditModal && <StepTwoEditModal
                    show={showStepTwoEditModal}
                    doctor={doctor}
                    goToNext={goToEditStepThree}
                    goBack={goBackToEditStepOne}
                    onClose={onClose}
                />
            }
            {
                showStepThreeEditModal && <StepThreeEditModal
                    show={showStepThreeEditModal}
                    doctor={doctor}
                    onSubmit={onSubmitEditForm}
                    goBack={goBackToEditStepTwo}
                    onClose={onClose}
                />
            }
            {
                showAvailabilityModal && <AvailabilityModal
                    label="Doctor"
                    show={showAvailabilityModal}
                    onSubmit={onChangeStatus}
                    item={doctor}
                    setShow={setShowAvailabilityModal}
                />
            }
        </Layout>)
}

export default Doctors;
