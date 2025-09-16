import React, {Fragment, useEffect, useRef, useState} from "react";

import * as Yup from "yup";
import {FormikValues, useFormik} from "formik";
import {Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition} from "@headlessui/react";
import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";

import {DoctorTypes, InputEvent} from "@/types";
import LabelWithInput from "@/components/Common/LabelWithInput";
import LabelSelectBox from "@/components/Common/LabelSelectBox";
import {api} from "@/api/api";
import {filterDigits, strcmp} from "@/utils/utils";
import {showErrorToast} from "@/utils/notify";

interface OwnProps {
    show: boolean;
    doctor: DoctorTypes | FormikValues;
    goToNext: (params: DoctorTypes | FormikValues) => unknown;
    goBack: (params: DoctorTypes | FormikValues) => unknown;
    onClose: (type: "create" | "edit" | "delete") => void;
}

type Props = OwnProps;

const validationSchema = Yup.object().shape({
    speciality_id: Yup.string().required().label("Speciality"),
    hospital_id: Yup.string().optional().nullable().label("Hospital"),
    experience: Yup.string().required().label("Experience"),
    pref_method: Yup.string().optional().label("Preferred Method of Referral"),
    integration_EMR: Yup.string().optional().label("Integration with EMR or Other System"),
    patient_info_saved_type: Yup.string().optional().label("How Patient Information is Stored and Transmitted"),
    data_protect_regulations: Yup.string().optional().label("Compliance with Patient Data Protection Regulations (HIPAA, GDPR, etc.)"),
    types_of_Img_services: Yup.string().optional().label("Types of Imaging Services Needed"),
    specific_equirements: Yup.string().optional().label("Specific Requirements or Special Instructions for Imaging"),
});

const referral_methods = [
    {label: "On-call", value: "On-call", color: "black"},
    {label: "Phone", value: "Phone", color: "black"},
    {label: "Email", value: "Email", color: "black"},
    {label: "Fax", value: "Fax", color: "black"},
]
const StepTwoModal: React.FC<Props> = ({show, goBack, goToNext, doctor, onClose}) => {
    const [hospitals, setHospitals] = useState<any[]>([]);
    const [specialities, setSpecialities] = useState([]);
    const [modalities, setModalities] = useState([]);
    const cancelButtonRef = useRef(null);


    const {values, touched, errors, setFieldValue, handleSubmit} = useFormik({
        validationSchema: validationSchema,
        initialValues: {
            hospital_id: 0,
            speciality_id: 0,
            experience: 0,
            pref_method: "",
            integration_EMR: "",
            patient_info_saved_type: "",
            data_protect_regulations: "",
            types_of_Img_services: "",
            specific_equirements: ""

        },
        onSubmit: (params: DoctorTypes | FormikValues) => {
            goToNext({...doctor, ...params});
        }
    })

    const onChangeInputValue = (type: keyof DoctorTypes, e: InputEvent) => {
        let value = e.target.value
        if (type === "experience") {
            value = filterDigits(value);
        }
        void setFieldValue(type, value);
    };


    const fetchAllHospitals = async () => {
        const {status, data: apiData} = await api.get(api.endpoints.branch.get, {});
        if (status === 200) {
            const {statusCode, data} = apiData;
            if (statusCode === 200) {
                const list = data.filter((item: {
                    client_type: string;
                }) => strcmp(item.client_type) === "hospital").map((item: { id: number; branch_name: string; }) => {
                    return {
                        value: item.id,
                        label: item.branch_name,
                        color: "black",
                    }
                })
                setHospitals(list);
            }
        }
    }

    const fetchSpecialities = async () => {
        const {status, data: apiData} = await api.get(api.endpoints.speciality.get, {});
        if (status === 200) {
            const {statusCode, data} = apiData;
            if (statusCode === 200) {
                const state_list = data.map((item: { id: number; speciality: string; }) => {
                    return {
                        value: item.id,
                        label: item.speciality,
                        color: "black"
                    }
                })
                setSpecialities(state_list);
            }
        }
    }

    const fetchModalities = async () => {
        try {
            const {status: apiStatus, data: apiData} = await api.get(api.endpoints.modality.get, {});
            if (apiStatus === 200) {
                const {statusCode, data} = apiData;
                if (statusCode === 200) {
                    const filtered = data.map((item: { test_type: string; }) => {
                        return {
                            value: item.test_type,
                            label: item.test_type
                        }
                    })
                    setModalities(filtered);
                }
            }
        } catch (e) {
            showErrorToast("Unable to fetch modalities");
        }
    }


    useEffect(() => {
        void (async () => {
            await fetchAllHospitals();
            await fetchSpecialities();
            await fetchModalities();
        })();
    }, []);

    useEffect(() => {
        if (doctor) {
            void (async () => {
                await setFieldValue("hospital_id", doctor.hospital_id);
                await setFieldValue("speciality_id", doctor.speciality_id);
                await setFieldValue("experience", Number(doctor.experience));
                await setFieldValue("pref_method", doctor.pref_method);
                await setFieldValue("integration_EMR", doctor.integration_EMR);
                await setFieldValue("patient_information_storage", doctor.patient_info_saved_type);
                await setFieldValue("data_protect_regulations", doctor.data_protect_regulations);
                await setFieldValue("types_of_Img_services", doctor.types_of_Img_services);
                await setFieldValue("specific_equirements", doctor.specific_equirements);

            })();
        }

    }, [doctor]);


    return (
        <Transition show={show} as={Fragment}>
            <Dialog as="div" className="relative z-10 max-w-2xl" initialFocus={cancelButtonRef}
                    onClose={() => onClose("create")}>
                <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"/>

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center lg:items-center lg:p-0">
                        <DialogPanel
                            style={{width: "850px"}}
                            className="relative transform rounded-lg bg-white text-left shadow-xl  transition-all lg:my-8 w-[calc(100%-62px)]">
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b-2">
                                <div className="lg:flex lg:items-start">
                                    <div className="lg:ml-4 lg:mt-0 lg:text-left w-full">
                                        <div className="flex justify-between w-full">
                                            <DialogTitle as="h3"
                                                         className="text-base font-semibold leading-6 text-gray-900">
                                                Add New Doctor
                                            </DialogTitle>
                                            <CloseIcon className="h-6 w-6 text-gray-500"
                                                       onClick={() => onClose("create")}/>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b">
                                <h6 className="text-gray-600 font-medium">Step 2 of 3</h6>
                                <span className="text-gray-400 text-xs">Work Experience, Skills and Specializations, License and Compliance, Technical Proficiency. </span>
                            </div>
                            <div className="px-4 p-1">
                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Work Experience , Skills
                                        and Specializations</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                                        <LabelSelectBox
                                            label="Hospital"
                                            value={values.hospital_id}
                                            setValue={option => setFieldValue("hospital_id", option.value)}
                                            options={hospitals}
                                            touched={touched.hospital_id}
                                            errorText={errors.hospital_id}
                                        />
                                        <LabelWithInput
                                            type="number"
                                            placeholder=""
                                            label="Years of Experience"
                                            onChange={(e: InputEvent) => onChangeInputValue("experience", e)}
                                            value={values.experience}
                                            errorText={errors.experience}
                                            touched={touched.experience}
                                        />
                                        <LabelSelectBox
                                            label={"Speciality"}
                                            value={values.speciality_id}
                                            setValue={option => setFieldValue("speciality_id", option.value)}
                                            options={specialities}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Referral Process
                                        Preferences</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                                        <LabelSelectBox
                                            label={"Preferred Method of Referral"}
                                            value={values.pref_method}
                                            setValue={(option) => setFieldValue("pref_method", option.value)}
                                            options={referral_methods}
                                        />
                                        <LabelWithInput
                                            label="Integration with EMR or Other System"
                                            onChange={(e: InputEvent) => onChangeInputValue("integration_EMR", e)}
                                            value={values.integration_EMR}
                                            errorText={errors.integration_EMR}
                                            touched={touched.integration_EMR}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Patient Information
                                        Handling</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                                        <LabelWithInput
                                            label="How Patient Information is Stored and Transmitted"
                                            lineBreak={2}
                                            onChange={(e: InputEvent) => onChangeInputValue("patient_info_saved_type", e)}
                                            value={values.patient_info_saved_type}
                                            errorText={errors.patient_info_saved_type}
                                            touched={touched.patient_info_saved_type}
                                        />
                                        <LabelWithInput
                                            label="Compliance with Patient Data Protection Regulations (HIPAA, GDPR, etc.)"
                                            onChange={(e: InputEvent) => onChangeInputValue("data_protect_regulations", e)}
                                            value={values.data_protect_regulations}
                                            errorText={errors.data_protect_regulations}
                                            touched={touched.data_protect_regulations}
                                        />

                                    </div>
                                </div>
                                <div className={"mb-4"}>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Imaging Services
                                        Requirements</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                                        <LabelSelectBox
                                            label={"Types of Imaging Services Needed"}
                                            value={values.types_of_Img_services}
                                            setValue={(option) => setFieldValue("types_of_Img_services", option.value)}
                                            options={modalities}
                                        />
                                        <LabelWithInput
                                            label="Specific Requirements or Special Instructions for Imaging"
                                            onChange={(e: InputEvent) => onChangeInputValue("specific_equirements", e)}
                                            value={values.specific_equirements}
                                            errorText={errors.specific_equirements}
                                            touched={touched.specific_equirements}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div
                                className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                                <button onClick={() => goBack(values)}
                                        className="bg-[#6C757D] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Back
                                </button>
                                <button onClick={() => handleSubmit()}
                                        className="bg-[#0D6EFD] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Next
                                </button>
                            </div>
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </Transition>
    )
}

export default StepTwoModal;
