import React, {Fragment, useRef} from "react"
import {Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition} from "@headlessui/react";
import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";
import trashIcon from "../../assets/svg/trash-alt-red.svg"
import {RadiologistTypes} from "@/types";
import {FormikValues} from "formik";


interface OwnProps {
    show: boolean;
    onDelete: (args:RadiologistTypes|FormikValues)=>void;
    radiologist: RadiologistTypes|FormikValues;
     onClose : (type:"create"|"edit"|"delete")=>void;
}
type Props = OwnProps;
const DeleteModal: React.FC<Props> = ({show,radiologist,onDelete,onClose}) => {
    const cancelButtonRef = useRef(null);

    const onCloseModal = ()=>{
        onClose("delete");
    }
    return (
        <Transition show={show} as={Fragment}>
            <Dialog as="div" className="relative z-10 max-w-2xl" initialFocus={cancelButtonRef} onClose={onCloseModal}>
                 <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"/>

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center sm:items-center sm:p-0">
                        
                            <DialogPanel
                                style={{width: "650px" }}
                                className="relative transform rounded-lg bg-white text-left shadow-xl  transition-all sm:my-8 w-[calc(100%-62px)]">
                                <div className="bg-white px-4 p-1 sm:p-4 sm:pb-2 border-b-2">
                                    <div className="sm:flex sm:items-start">
                                        <div className=" text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                                            <div className="flex justify-between w-full">
                                                <DialogTitle as="h3" className="text-base font-semibold leading-6 text-gray-900">
                                                    Delete Radiologist
                                                </DialogTitle>
                                                <CloseIcon className="h-6 w-6 text-gray-500" onClick={() => onCloseModal()}/>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col justify-center p-5 text-black items-center h-[70%] gap-y-10">
                            <div className="flex items-center justify-center w-[6.875rem] h-[6.875rem] rounded-full bg-[#F8D7DA]">
                                <img src={trashIcon} alt="" />
                            </div>
                            <h1 className="font-bold text-center text-xl">Are you sure you want to permanently delete this Radiologist ?</h1>
                            <div className="text-center">
                                <h4 className="font-bold">Deleting this account will:</h4>
                                <p>- Irreversibly remove all  data from your platform.</p>
                                <p>- Terminate access to  account and any associated services.</p>
                            </div>
                            <div className="text-center">
                                <h4 className="font-bold">Please consider the following:</h4>
                                <p>- This action is irreversible, Your data cannot be recovered</p>
                            </div>
                            </div>
                                <div className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                                    <button type="button" onClick={()=>onDelete(radiologist)} className="bg-[#ff3e3e] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                        Delete
                                    </button>
                                </div>
                            </DialogPanel>
                        
                    </div>
                </div>
            </Dialog>
        </Transition>
    )
}

export default DeleteModal;
