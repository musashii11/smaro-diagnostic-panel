import React, {Fragment, useEffect, useRef} from "react";
import {Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition} from "@headlessui/react"


import * as Yup from "yup";
import {FormikValues, useFormik} from "formik";


import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";
import LabelWithInput from "@/components/Common/LabelWithInput";

import {BranchTypes, InputEvent, InputTextAreaEvent} from "@/types";


interface OwnProps {
    show: boolean;
    setShow: (value: boolean) => void;
    setShowStepTwo: (value: boolean) => void;
    branch: BranchTypes | FormikValues;
    goToNext: (params: BranchTypes | FormikValues) => unknown;
    goBack: (params: BranchTypes | FormikValues) => unknown;
    onClose: (type: "create" | "edit") => void;
}

const validationSchema = Yup.object().shape({
    sec_measures_for_data_protection: Yup.string().optional().nullable().label("Security Measures for Patient Data Protection"),
    access_control_mechanisms_data: Yup.string().optional().nullable().label("Access Control Mechanisms for Data Handling"),
    disaster_recovery_plan: Yup.string().optional().nullable().label("Disaster Recovery Plan"),
    com_proto_img_reports: Yup.string().optional().nullable().label("Communication Protocols for Sending/Receiving Images and Reports"),
    billing_contact_info: Yup.string().optional().nullable().label("Billing Contact Information"),
    comments: Yup.string().optional().nullable().label("Comments"),
    emr_system_used: Yup.string().optional().nullable().label("EMR system")
});

const StepThreeEditModal: React.FC<OwnProps> = ({
                                                    show,
                                                    setShow,
                                                    goToNext,
                                                    goBack,
                                                    branch,
                                                    onClose
                                                }) => {

    const {values, touched, errors, handleSubmit, setFieldValue} = useFormik({
        initialValues: {
            sec_measures_for_data_protection: "",
            access_control_mechanisms_data: "",
            disaster_recovery_plan: "",
            com_proto_img_reports: "",
            billing_contact_info: "",
            comments: "",
            emr_system_used: ""
        },
        validationSchema: validationSchema,
        onSubmit: (params: BranchTypes | FormikValues) => {
            goToNext(params)
        }
    });

    const onSetInputValue = (type: keyof BranchTypes, e: InputEvent) => {
        void setFieldValue(type, e.target.value)
    }

    const onSetTextAreaInputValue = (type: keyof BranchTypes, e: InputTextAreaEvent) => {
        void setFieldValue(type, e.target.value)
    }

    const cancelButtonRef = useRef(null);

    useEffect(() => {
        if (branch) {
            void (async () => {
                await setFieldValue("sec_measures_for_data_protection", branch.sec_measures_for_data_protection);
                await setFieldValue("access_control_mechanisms_data", branch.access_control_mechanisms_data);
                await setFieldValue("disaster_recovery_plan", branch.disaster_recovery_plan);
                await setFieldValue("com_proto_img_reports", branch.com_proto_img_reports);
                await setFieldValue("billing_contact_info", branch.billing_contact_info);
                await setFieldValue("comments", branch.comments);
                await setFieldValue("emr_system_used", branch.emr_system_used)
            })();
        }

    }, [branch]);

    return (
        <Transition show={show} as={Fragment}>
            <Dialog as="div" className="relative z-10 max-w-2xl" initialFocus={cancelButtonRef} onClose={(val) => {
                setShow(val);
                goBack(branch);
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
                                <h6 className="text-gray-600 font-medium">Step 3 of 3</h6>
                                <span className="text-gray-400 text-xs">Data Security and Access, Integration and Communication, Billing and Payment Information,Additional Comments or Notes.</span>
                            </div>
                            <div className="px-4 p-1">
                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Data Security and
                                        Access</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-y-4 gap-x-4">
                                        <LabelWithInput
                                            label="Security Measures for Patient Data Protection"
                                            value={values.sec_measures_for_data_protection}
                                            onChange={(e: InputEvent) => onSetInputValue("sec_measures_for_data_protection", e)}
                                            errorText={errors.sec_measures_for_data_protection}
                                            touched={touched.sec_measures_for_data_protection}
                                        />
                                        <LabelWithInput
                                            onChange={(e: InputEvent) => onSetInputValue("access_control_mechanisms_data", e)}
                                            label="Access Control Mechanisms for Data Handling"
                                            value={values.access_control_mechanisms_data}
                                            errorText={errors.access_control_mechanisms_data}
                                            touched={touched.access_control_mechanisms_data}
                                        />
                                        <LabelWithInput
                                            onChange={(e: InputEvent) => onSetInputValue("disaster_recovery_plan", e)}
                                            label="Disaster Recovery Plan"
                                            value={values.disaster_recovery_plan}
                                            errorText={errors.disaster_recovery_plan}
                                            touched={touched.disaster_recovery_plan}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Integration and
                                        Communication</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-y-4 gap-x-4 items-end">
                                        <LabelWithInput
                                            onChange={(e: InputEvent) => onSetInputValue("emr_system_used", e)}
                                            label="Electronic Medical Record (EMR) System Used (if any)"
                                            value={values.emr_system_used}
                                            errorText={errors.emr_system_used}
                                            touched={touched.emr_system_used}
                                        />
                                        <LabelWithInput
                                            onChange={(e: InputEvent) => onSetInputValue("com_proto_img_reports", e)}
                                            label="Communication Protocols for Sending/Receiving Images and Reports"
                                            value={values.com_proto_img_reports}
                                            errorText={errors.com_proto_img_reports}
                                            touched={touched.com_proto_img_reports}
                                        />

                                        <LabelWithInput
                                            onChange={(e: InputEvent) => onSetInputValue("billing_contact_info", e)}
                                            label="Billing Contact Information"
                                            value={values.billing_contact_info}
                                            errorText={errors.billing_contact_info}
                                            touched={touched.billing_contact_info}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Additional Comments or
                                        Notes</h1>
                                    <div className="w-full">
                                           <textarea
                                               className="text-base font-normal  w-[725px] text-black px-2 py-[5px] bg-white border border-[#DEE2E6] outline-none rounded-[6px]"
                                               placeholder="Write a message"
                                               onChange={(e: InputTextAreaEvent) => onSetTextAreaInputValue("comments", e)}
                                               defaultValue={values.comments}
                                           />

                                    </div>
                                    {touched.comments && errors?.comments &&
                                        <span className="text-xs text-red-600">{String(errors?.comments)}</span>}
                                </div>
                            </div>
                            <div
                                className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                                <button onClick={() => goBack(branch)}
                                        className="bg-[#6C757D] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Back
                                </button>
                                <button onClick={() => handleSubmit()}
                                        className="bg-[#0D6EFD] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Update
                                </button>
                            </div>
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </Transition>
    )
}
export default StepThreeEditModal;
