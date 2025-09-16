import React, {Fragment, useRef} from "react";
import {Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition} from "@headlessui/react";
import closeIcon from "@/assets/svg/x-mark.svg";
import LabelContainer from "@/components/Common/LabelContainer";
import {PatientTypes} from "@/types";

interface OwnProps {
    show: boolean;
    patient: PatientTypes;
    onClose: (action: "create" | "edit" | "view" | "delete") => void;
}

type Props = OwnProps;

const ViewModal: React.FC<Props> = ({show, patient, onClose}) => {

    const cancelButtonRef = useRef(null);

    return (
        <Transition show={show} as={Fragment}>
            <Dialog as="div" className="relative z-10 max-w-2xl" initialFocus={cancelButtonRef}
                    onClose={() => onClose("view")}>
                <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"/>

                <div className="fixed inset-0 z-10 overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center lg:items-center lg:p-0">
                        <DialogPanel
                            style={{width: "42.875rem", height: "28.563rem"}}
                            className="relative transform rounded-lg bg-white text-left shadow-xl transition-all lg:my-8 w-[calc(100%-62px)]"
                        >
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b-2">
                                <div className="lg:flex lg:items-start">
                                    <div className="text-center lg:mt-0 lg:text-left w-full">
                                        <div className="flex justify-between w-full">
                                            <DialogTitle as="h3"
                                                         className="text-base font-semibold leading-6 text-gray-900">
                                                Patient Preview
                                            </DialogTitle>
                                            <img className="text-blue-500 w-5" src={closeIcon}
                                                 onClick={() => onClose("view")} alt="Close"/>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="w-full h-full flex flex-col gap-y-5 px-10 pt-10">
                                <div className="flex gap-x-5 w-full justify-between">
                                    <div className="w-40">
                                        <LabelContainer label="Name">
                                            <p className="text-gray-500">{patient.patient_name}</p>
                                        </LabelContainer>
                                    </div>
                                    <div className="w-40">
                                        <LabelContainer label="Mobile No">
                                            <p className="text-gray-500">{patient.patient_email}</p>
                                        </LabelContainer>
                                    </div>
                                </div>
                                <div className="flex gap-x-5 w-full justify-between">
                                    <div className="w-40">
                                        <LabelContainer label="Age">
                                            <p className="text-gray-500">{patient?.age}</p>
                                        </LabelContainer>
                                    </div>
                                </div>
                                <div className="flex gap-x-5 w-full justify-between">
                                    <div className="w-40">
                                        <LabelContainer label="Address">
                                            <p className="text-gray-500">{patient.address}</p>
                                        </LabelContainer>
                                    </div>
                                </div>
                            </div>
                            <div
                                className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                                <button onClick={() => onClose("view")}
                                        className="bg-[#6C757D] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Cancel
                                </button>
                            </div>
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}

export default ViewModal;
