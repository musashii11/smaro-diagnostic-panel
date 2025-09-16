import React, {Fragment, useRef,} from "react"
import {Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition} from "@headlessui/react"
import closeIcon from "@/assets/svg/x-mark.svg"
import {SiTicktick} from "react-icons/si";

import {PatientTypes} from "@/types";
import {FormikValues} from "formik";
import classNames from "classnames";
import {FcCancel} from "react-icons/fc";

interface OwnProps {
    show: boolean;
    item: PatientTypes;
    onClose: (action: "create" | "edit" | "view" | "delete" | "change-status") => void;
    onSubmit: (params: PatientTypes | FormikValues) => void;
}

type Props = OwnProps;

const AvailabilityModal: React.FC<Props> = ({show, item, onSubmit, onClose}) => {


    const cancelButtonRef = useRef(null)

    return (
        <Transition show={show} as={Fragment}>
            <Dialog as="div" className="relative z-10 max-w-2xl" initialFocus={cancelButtonRef}
                    onClose={() => onClose("change-status")}>
                <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"/>

                <div className="fixed inset-0 z-10  overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center lg:items-center lg:p-0">
                        <DialogPanel
                            style={{width: "650px", height: "450px"}}
                            className="relative transform rounded-lg bg-white text-left shadow-xl  transition-all lg:my-8 w-[calc(100%-62px)]">
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b-2">
                                <div className="lg:flex lg:items-start">
                                    <div className="text-center lg:mt-0 lg:text-left w-full">
                                        <div className="flex justify-between w-full">
                                            <DialogTitle as="h3"
                                                         className="text-base font-semibold leading-6 text-gray-900">
                                                {item.estatus === 1 ? "De-Activate" : "Activate"} Patient
                                            </DialogTitle>
                                            <img className="text-blue-500 w-5" src={closeIcon}
                                                 onClick={() => onClose("change-status")} alt=""/>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col justify-center text-black items-center h-[70%] gap-y-10">
                                <div
                                    className="flex items-center justify-center w-[6.875rem] h-[6.875rem] rounded-full ">
                                    {item.estatus === 1 ? <FcCancel className="" size={65}/> :
                                        <SiTicktick className="" size={65} color="green"/>}
                                </div>
                                <h1 className="font-bold text-xl">Are you sure you want
                                    to {item.estatus === 1 ? "De-Activate" : "Activate"} the patient ?</h1>
                            </div>

                            <div
                                className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                                <button onClick={() => onClose("change-status")}
                                        className="bg-[#6C757D] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Cancel
                                </button>
                                <button type="button" onClick={() => onSubmit(item)}
                                        className={classNames("rounded-[4px] text-base font-semibold px-4 py-[10px]", item.estatus === 1 ? "bg-red-600" : "bg-green-600")}>
                                    {item.estatus === 1 ? "De-Activate" : "Activate"}
                                </button>
                            </div>
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </Transition>
    )
}

export default AvailabilityModal;
