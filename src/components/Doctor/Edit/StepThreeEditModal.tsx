import React, {Fragment, useEffect, useRef} from "react";
import {Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition} from "@headlessui/react"
import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";

import {FormikValues, useFormik} from "formik";
import {DoctorTypes, InputEvent, InputTextAreaEvent} from "@/types";
import * as Yup from "yup"
import {filterDigits, isStr} from "@/utils/utils";

import LabelWithInput from "@/components/Common/LabelWithInput";
import LabelSelectBox from "@/components/Common/LabelSelectBox";

interface OwnProps {
    show: boolean;
    doctor: DoctorTypes | FormikValues;
    onSubmit: (params: DoctorTypes | FormikValues) => any;
    goBack: (params: DoctorTypes | FormikValues) => any;
    onClose: (type: "create" | "edit" | "delete") => void;
}

type Props = OwnProps;

const validationSchema = Yup.object().shape({
    pref_com_channels: Yup.string().optional().label("Preferred Communication Channels"),
    avail_for_consultation: Yup.string().optional().label("Availability for Consultation or Discussion on Cases"),
    report_delivery_time: Yup.string().optional().label("Expectations for Report Delivery Time"),
    feedback_mechanisms: Yup.string().optional().label("Feedback Mechanisms for Report Accuracy and Quality"),
    avg_no_of_referrals: Yup.string().optional().label("Average Number of Referrals per Month"),
    specialty_focus: Yup.string().optional().label("Specialty Focus"),
    comments: Yup.string().optional().label("Additional Info"),
});

const consultancy_options = [
    {
        label: "Yes",
        value: "yes",
        color: "blue",
    },
    {
        label: "No",
        value: "no",
        color: "red",
    },
]

const StepThreeEditModal: React.FC<Props> = ({goBack, onSubmit, doctor, onClose, show}) => {
    const cancelButtonRef = useRef(null);
    const {values, touched, errors, setFieldValue, handleSubmit} = useFormik({
        validationSchema: validationSchema,
        initialValues: {
            pref_com_channels: "",
            avail_for_consultation: "",
            report_delivery_time: "",
            feedback_mechanisms: "",
            avg_no_of_referrals: "",
            specialty_focus: "",
            comments: ""
        },
        onSubmit: (params: DoctorTypes | FormikValues) => {
            onSubmit({...doctor, ...params});
        }
    });

    const onSetInputValue = (type: keyof DoctorTypes, e: InputEvent | InputTextAreaEvent) => {
        let value = e.target.value
        if (type === "avg_no_of_referrals") {
            value = filterDigits(value);
        }
        void setFieldValue(type, value);
    };

    useEffect(() => {
        if (doctor) {
            void (async () => {
                await setFieldValue("pref_com_channels", doctor.pref_com_channels);
                await setFieldValue("avail_for_consultation", doctor.avail_for_consultation);
                await setFieldValue("report_delivery_time", doctor.report_delivery_time);
                await setFieldValue("feedback_mechanisms", doctor.feedback_mechanisms);
                await setFieldValue("avg_no_of_referrals", doctor.avg_no_of_referrals);
                await setFieldValue("specialty_focus", doctor.specialty_focus);
                await setFieldValue("comments", doctor.comments);

            })();
        }

    }, [doctor]);

    return (
        <Transition show={show} as={Fragment}>
            <Dialog as="div" className="relative z-10 max-w-2xl" initialFocus={cancelButtonRef}
                    onClose={() => onClose("edit")}>
                <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"/>

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center lg:items-center lg:p-0">
                        <DialogPanel
                            style={{width: "850px"}}
                            className="relative transform rounded-lg bg-white text-left shadow-xl  transition-all lg:my-8 w-[calc(100%-62px)]">
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b-2">
                                <div className="lg:flex lg:items-start">
                                    <div className=" text-center lg:ml-4 lg:mt-0 lg:text-left w-full">
                                        <div className="flex justify-between w-full">
                                            <DialogTitle as="h3"
                                                         className="text-base font-semibold leading-6 text-gray-900">
                                                Edit Doctor
                                            </DialogTitle>
                                            <CloseIcon className="h-6 w-6 text-gray-500"
                                                       onClick={() => onClose("edit")}/>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b">
                                <h6 className="text-gray-600 font-medium">Step 3 of 3</h6>
                                <span className="text-gray-400 text-xs">Availability and Preferences, Quality Assurance and Peer Review, References and Recommendations, Additional Comments or Notes </span>
                            </div>
                            <div className="px-4 p-1">
                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Communication
                                        Preferences</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                                        <LabelWithInput
                                            label="Preferred Communication Channels (Email, Phone, etc.)"
                                            onChange={(e: InputEvent) => onSetInputValue("pref_com_channels", e)}
                                            value={values.pref_com_channels}
                                            errorText={errors.pref_com_channels}
                                            touched={touched.pref_com_channels}
                                        />
                                        <LabelSelectBox
                                            label="Availability for Consultation or Discussion on Cases"
                                            value={values.avail_for_consultation}
                                            setValue={option => setFieldValue("avail_for_consultation", option.value)}
                                            options={consultancy_options}
                                            touched={touched.avail_for_consultation}
                                            errorText={errors.avail_for_consultation}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Reporting and
                                        Feedback</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                                        <LabelWithInput
                                            label="Expectations for Report Delivery Time"
                                            onChange={(e: InputEvent) => onSetInputValue("report_delivery_time", e)}
                                            value={values.report_delivery_time}
                                            errorText={errors.report_delivery_time}
                                            touched={touched.report_delivery_time}
                                        />
                                        <LabelWithInput
                                            label="Feedback Mechanisms for Report Accuracy and Quality"
                                            onChange={(e: InputEvent) => onSetInputValue("feedback_mechanisms", e)}
                                            value={values.feedback_mechanisms}
                                            errorText={errors.feedback_mechanisms}
                                            touched={touched.feedback_mechanisms}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Referral Volume and
                                        Specialty Focus</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                                        <LabelWithInput
                                            label="Average Number of Referrals per Month"
                                            onChange={(e: InputEvent) => onSetInputValue("avg_no_of_referrals", e)}
                                            value={values.avg_no_of_referrals}
                                            errorText={errors.avg_no_of_referrals}
                                            touched={touched.avg_no_of_referrals}
                                        />
                                        <LabelWithInput
                                            label="Specialty Focus (Orthopedics, Neurology, etc.)"
                                            onChange={(e: InputEvent) => onSetInputValue("specialty_focus", e)}
                                            value={values.specialty_focus}
                                            errorText={errors.specialty_focus}
                                            touched={touched.specialty_focus}
                                        />
                                    </div>
                                </div>
                                <div className="mb-4">
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Additional Comments or
                                        Notes</h1>
                                    <div className="w-full">
                                           <textarea
                                               value={values.comments}
                                               onChange={(e: InputTextAreaEvent) => onSetInputValue("comments", e)}
                                               className="text-base font-normal resize-y min-h-[100px] w-full h-[80px] text-black px-2 py-[5px] bg-white border border-[#DEE2E6] outline-none rounded-[6px]"
                                               placeholder="Write a message"
                                           />
                                    </div>
                                    {isStr(errors.comments) &&
                                        <span className="text-xs text-red-600">{String(errors.comments)}</span>}
                                </div>
                            </div>
                            <div
                                className=" h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                                <button onClick={() => goBack(values)}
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
