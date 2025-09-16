import React, {Fragment, useEffect, useRef, useState} from "react";
import {Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition} from "@headlessui/react"

import {FormikValues, useFormik} from "formik";
import * as Yup from "yup";
import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";

import LabelWithInput from "@/components/Common/LabelWithInput";
import MultiSelectBox from "@/components/Common/MultiSelectBox";
import LabelSelectBox from "@/components/Common/LabelSelectBox";


import {BranchTypes, InputEvent} from "@/types";
import SwitchInput from "@/components/Common/SwitchInput";
import {filterDigits} from "@/utils/utils";
import {api} from "@/api/api";

interface StepTwoDiagnosticModalProps {
    show: boolean;
    setShow: (value: boolean) => void;
    setShowStepOne: (value: boolean) => void;
    branch: BranchTypes | FormikValues;
    goToNext: (params: BranchTypes | FormikValues) => any;
    goBack: (params: BranchTypes | FormikValues) => any;
    onClose: (type: "create" | "edit") => void;
}

const validationSchema = Yup.object().shape({
    no_of_Img_machines: Yup.number().optional().nullable().label("Number of Imaging Machines"),
    hours_of_peration: Yup.string().optional().nullable().label("Hours of Operation"),
    dicom_comp_of_Img_equip: Yup.string().optional().nullable().label("DCIM Compatibility Of Imaging Equipment"),
    res_time_exp_for_Img_analysis: Yup.string().optional().nullable().label("Response Time Expectations for Image Analysis"),
    avail_urgent_cases: Yup.string().optional().nullable().label("Availability For Urgent Cases"),
    reporting_formats: Yup.string().optional().nullable().label("Reporting Format And Timelines"),
    accreditation_info: Yup.string().optional().nullable().label("Accreditation Info"),
    types_of_Img_equipmens: Yup.string().required().label("Types Of Imaging Equipments"),
});

const closed_question_options = [
    {value: "1", label: "Yes", color: "black"},
    {value: "0", label: "No", color: "black"}
]

const hour_options: { label: string; value: any; color: string; }[] = [];
for (let i = 1; i <= 24; i++) {
    hour_options.push({value: `${i}`, label: `${i} hr`, color: "#000000"});
}
hour_options.push({value: "24/7", label: "24/7", color: "#FF0000"});

const StepTwoEditModal: React.FC<StepTwoDiagnosticModalProps> = ({
                                                                     show,
                                                                     setShow,
                                                                     setShowStepOne,
                                                                     goToNext,
                                                                     goBack,
                                                                     branch,
                                                                     onClose
                                                                 }) => {
    const [equipTypes, setEquipTypes] = useState([]);
    const [imagingEquipments, setImagingEquipments] = useState([]);
    const cancelButtonRef = useRef(null);
    const {values, touched, errors, handleSubmit, setFieldValue} = useFormik({
        initialValues: {
            no_of_Img_machines: 0,
            types_of_Img_equipmens: "",
            hours_of_peration: "",
            dicom_comp_of_Img_equip: "",
            info_on_pacs: "",
            Internet_con_details: "",
            res_time_exp_for_Img_analysis: "",
            avail_urgent_cases: "",
            reporting_formats: "",
            accreditation_info: "",
            radiologists_credentials: "",
            sec_measures_for_data_protection: "",
            access_control_mechanisms_data: "",
        },
        validationSchema: validationSchema,
        onSubmit: (params: BranchTypes | FormikValues) => {
            const imaging_equip_types = imagingEquipments.map((item: { value: any }) => item.value).join(",")
            goToNext({
                ...params,
                types_of_Img_equipments: imaging_equip_types,
                hours_of_operation: params.hours_of_peration,
            });
        }
    });

    const onSetInputValue = (key: keyof BranchTypes, e: InputEvent) => {
        let value = e.target.value;
        if (key === "hours_of_peration" || key === "no_of_Img_machines") {
            value = filterDigits(value);
        }
        void setFieldValue(key, value);
    }

    const toggleCheckBox = (key: keyof BranchTypes, value: boolean) => {
        void setFieldValue(key, !value)
    }

    const fetchModalities = async () => {
        try {
            const {status: apiStatus, data: apiData} = await api.get(api.endpoints.modality.get, {});
            if (apiStatus === 200) {
                const {statusCode, data} = apiData;
                if (statusCode === 200) {
                    const filtered = data.map((item: { modality: string; }) => {
                        return {
                            value: item.modality,
                            label: item.modality
                        }
                    })
                    setEquipTypes(filtered);
                }
            }
        } catch (e) {
            console.log(e);
        }
    }
    useEffect(() => {
        void (async () => {
            await fetchModalities();
        })();
    }, []);

    useEffect(() => {
        if (branch) {
            void (async () => {
                await setFieldValue("no_of_Img_machines", branch.no_of_Img_machines);
                await setFieldValue("hours_of_peration", branch.hours_of_peration);
                await setFieldValue("dicom_comp_of_Img_equip", branch.dicom_comp_of_Img_equip);
                await setFieldValue("info_on_pacs", branch.info_on_pacs);
                await setFieldValue("Internet_con_details", branch.Internet_con_details);
                await setFieldValue("res_time_exp_for_Img_analysis", branch.res_time_exp_for_Img_analysis);
                await setFieldValue("avail_urgent_cases", branch.avail_urgent_cases);
                await setFieldValue("reporting_formats", branch.reporting_formats);
                await setFieldValue("accreditation_info", branch.accreditation_info);
                await setFieldValue("radiologists_credentials", branch.radiologists_credentials);
                await setFieldValue("sec_measures_for_data_protection", branch.sec_measures_for_data_protection);
                await setFieldValue("access_control_mechanisms_data", branch.access_control_mechanisms_data);

                let types_of_image_equips = branch?.types_of_Img_equipmens?.split(",");
                types_of_image_equips = types_of_image_equips.map((item: string) => {
                    return {
                        label: item,
                        value: item,
                        color: "black",
                    }
                });
                await setFieldValue("types_of_Img_equipmens", branch.types_of_Img_equipmens);
                setImagingEquipments(types_of_image_equips);

            })();
        }

    }, [branch]);

    const onSelectOption = (key: keyof BranchTypes, item: { label: string, value: number, color: string }) => {
        void setFieldValue(key, item.value);
    }

    useEffect(() => {
        const selected = imagingEquipments.map((item: { value: any }) => item.value).join(",");
        void setFieldValue("types_of_Img_equipmens", selected);

    }, [imagingEquipments]);

    return (
        <Transition show={show} as={Fragment}>
            <Dialog as="div" className="relative z-10 max-w-2xl" initialFocus={cancelButtonRef} onClose={(val) => {
                setShow(val);
                setShowStepOne(!val)
            }}>
                <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"/>

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center lg:items-center lg:p-0">
                        <DialogPanel
                            style={{width: "1000px"}}
                            className="relative transform rounded-lg bg-white text-left shadow-xl  transition-all lg:my-8 w-[calc(100%-62px)]">
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b-2">
                                <div className="lg:flex lg:items-start">
                                    <div className="text-center lg:mt-0 lg:text-left w-full">
                                        <div className="flex justify-between w-full">
                                            <DialogTitle as="h3"
                                                         className="text-base font-semibold leading-6 text-gray-900">
                                                Edit Diagnostic Branch
                                            </DialogTitle>
                                            <CloseIcon className="h-6 w-6 text-gray-500"
                                                       onClick={() => onClose("edit")}/>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b">
                                <h6 className="text-gray-600 font-medium">Step 2 of 3</h6>
                                <span className="text-gray-400 text-xs">Facility Details, Technical Requirements,Service Level Agreement (SLA) Preferences,Credentials and Certifications.</span>
                            </div>

                            <div className="px-4 p-1">

                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Facility Details</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-y-4 gap-x-4">
                                        <LabelWithInput
                                            onChange={(e: InputEvent) => onSetInputValue("no_of_Img_machines", e)}
                                            placeholder="12"
                                            label="Number of Imaging Machines"
                                            value={values.no_of_Img_machines}
                                            errorText={errors.no_of_Img_machines}
                                            touched={touched.no_of_Img_machines}
                                        />

                                        <MultiSelectBox
                                            label={"Types of Imaging Equipment Available"}
                                            value={imagingEquipments}
                                            setValue={(val) => setImagingEquipments(val)}
                                            options={equipTypes}
                                            errorText={errors?.types_of_Img_equipmens}
                                            touched={touched.types_of_Img_equipmens}
                                        />

                                        <LabelSelectBox
                                            label={"Hours of Operation"}
                                            value={values.hours_of_peration}
                                            setValue={(val) => onSelectOption("hours_of_peration", val)}
                                            options={hour_options}
                                            errorText={errors?.hours_of_peration}
                                            touched={touched.hours_of_peration}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Technical
                                        Requirements</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-y-4 gap-x-4">
                                        <LabelSelectBox
                                            label={"DCIM Compatibility Of Imaging Equipment"}
                                            value={values.dicom_comp_of_Img_equip}
                                            setValue={(val) => onSelectOption("dicom_comp_of_Img_equip", val)}
                                            options={closed_question_options}
                                            errorText={errors?.dicom_comp_of_Img_equip}
                                            touched={touched.dicom_comp_of_Img_equip}
                                        />

                                        <LabelWithInput
                                            onChange={(e: InputEvent) => onSetInputValue("info_on_pacs", e)}
                                            value={values.info_on_pacs}
                                            label="Information on PACS"
                                            errorText={errors.info_on_pacs}
                                            touched={touched.info_on_pacs}
                                        />
                                        <LabelWithInput
                                            onChange={(e: InputEvent) => onSetInputValue("Internet_con_details", e)}
                                            value={values.Internet_con_details}
                                            label="Internet Connectivity Details"
                                            errorText={errors.Internet_con_details}
                                            touched={touched.Internet_con_details}
                                        />

                                    </div>
                                </div>
                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Service Level Agreement
                                        (SLA) Preferences</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-y-4 gap-x-4">
                                        <LabelWithInput
                                            onChange={(e: InputEvent) => onSetInputValue("res_time_exp_for_Img_analysis", e)}
                                            value={values.res_time_exp_for_Img_analysis}
                                            label="Response Time Expectations for Image Analysis"
                                            errorText={errors.res_time_exp_for_Img_analysis}
                                            touched={touched.res_time_exp_for_Img_analysis}
                                        />
                                        <LabelSelectBox
                                            label={"Availability for Urgent Cases"}
                                            value={String(values.avail_urgent_cases)}
                                            setValue={option => onSelectOption("avail_urgent_cases", option)}
                                            options={closed_question_options}
                                            errorText={errors?.avail_urgent_cases}
                                            touched={touched.avail_urgent_cases}
                                        />

                                        <LabelWithInput
                                            onChange={(e: InputEvent) => onSetInputValue("reporting_formats", e)}
                                            value={values.reporting_formats}
                                            label="Reporting Formats and Timelines"
                                            errorText={errors.reporting_formats}
                                            touched={touched.reporting_formats}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Credentials and
                                        Certifications:</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-y-4 gap-x-4">

                                        <SwitchInput
                                            label="Accreditation Information (if any)"
                                            value={values.accreditation_info}
                                            setValue={() => toggleCheckBox("accreditation_info", Boolean(values?.accreditation_info))}
                                            errorText={errors.accreditation_info}
                                        />
                                        <LabelWithInput
                                            onChange={(e: InputEvent) => onSetInputValue("radiologists_credentials", e)}
                                            value={values.radiologists_credentials}
                                            label="Radiologists' Credentials and Certifications"
                                            errorText={errors.radiologists_credentials}
                                            touched={touched.radiologists_credentials}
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

export default StepTwoEditModal;
