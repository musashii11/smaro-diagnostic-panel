import React, {Fragment, useRef} from "react"
import {Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition} from "@headlessui/react";
import {showErrorToast, showSuccessToast} from "@/utils/notify";
import {BranchTypes} from "@/types";
import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";
import trashIcon from "@/assets/svg/trash-alt-red.svg";
import useAuth from "@/hooks/useAuth";
import {api} from "@/api/api";


interface OwnProps {
    show: boolean;
    setShow: (value: boolean) => void;
    branchData: BranchTypes;
    onSubmit?: (params: any) => any;
    fetchAll: () => Promise<void>
}

type Props = OwnProps;


const DeleteModal: React.FC<Props> = ({show, setShow, branchData, fetchAll}) => {
    const {token} = useAuth()
    const handleDelete = async () => {
        const formData = {
            branch_id: branchData.id,
            client_id: branchData.client_id,
        };

        const requestOptions = {
            method: "POST", // Change to POST
            headers: {
                "Content-Type": "application/json",
                "token": token
            },
            body: JSON.stringify(formData),
        };

        try {
            const response = await fetch(api.endpoints.branch.delete, requestOptions);
            if (response.status === 200) {
                await fetchAll();
                setShow(false);
                showSuccessToast("Successfully deleted the branch")
            } else {
                const errorData = await response.json();
                console.error("Error details:", errorData);
                showErrorToast(errorData)
            }
        } catch (error) {
            console.error("Error during delete:", error);
        }
    };


    const cancelButtonRef = useRef(null)


    return (
        <Transition show={show} as={Fragment}>
            <Dialog as="div" className="relative z-10 max-w-2xl" initialFocus={cancelButtonRef} onClose={setShow}>
                <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"/>

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center lg:items-center lg:p-0">
                        <DialogPanel
                            style={{width: "1200px", height: "750px"}}
                            className="relative transform rounded-lg bg-white text-left shadow-xl  transition-all lg:my-8 w-[calc(100%-62px)]">
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b-2">
                                <div className="lg:flex lg:items-start">
                                    <div className="text-center lg:mt-0 lg:text-left w-full">
                                        <div className="flex justify-between w-full">
                                            <DialogTitle as="h3"
                                                         className="text-base font-semibold leading-6 text-gray-900">
                                                Delete Diagnostic
                                            </DialogTitle>
                                            <CloseIcon className="h-6 w-6 text-gray-500"
                                                       onClick={() => setShow(false)}/>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col justify-center text-black items-center h-[70%] gap-y-10">
                                <div
                                    className="flex items-center justify-center w-[6.875rem] h-[6.875rem] rounded-full bg-[#F8D7DA]">
                                    <img src={trashIcon} alt=""/>
                                </div>
                                <h1 className="font-bold text-xl">Are you sure you want to permanently delete this
                                    diagnostic ?</h1>
                                <div className="text-center">
                                    <h4 className="font-bold">Deleting your account will:</h4>
                                    <p>- Irreversibly remove all your data from your platform.</p>
                                    <p>- Terminate access to your account and any associated services.</p>
                                </div>
                                <div className="text-center">
                                    <h4 className="font-bold">Please consider the following:</h4>
                                    <p>- This action is irreversible, Your data cannot be recovered</p>
                                </div>
                            </div>
                            <div
                                className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                                <button
                                    type="button"
                                    onClick={() => setShow(false)}
                                    className="bg-[#808080] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    className="bg-[#ff3e3e] rounded-[4px] text-base font-semibold px-4 py-[10px]">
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
