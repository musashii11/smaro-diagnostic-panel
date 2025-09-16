import React, {Fragment, useRef, useState} from "react"
import {Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition} from "@headlessui/react"
import closeIcon from "@/assets/svg/x-mark.svg"
import LabelWithInput from "@/components/Common/LabelWithInput";
import {InputEvent} from "@/types";
import {isNum} from "@/utils/utils";

interface OwnProps {
    show: boolean;
    value: number;
    setValue: (value: number) => void;
    setShow: (value: boolean) => void;
    onSubmit: (amount: number) => void;
}

type Props = OwnProps;

const AddCreditsModal: React.FC<Props> = ({value, setValue, show, setShow, onSubmit}) => {

    const cancelButtonRef = useRef(null);
    const [error, setError] = useState("");
    const handleSubmit = () => {
        setError("");
        if (!isNum(value)) {
            setError("This field is required");
            return;
        }
        onSubmit(value);
    }

    return (
        <Transition show={show} as={Fragment}>
            <Dialog as="div" className="relative z-10 max-w-2xl" initialFocus={cancelButtonRef} onClose={setShow}>
                <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"/>

                <div className="fixed inset-0 z-10  overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center lg:items-center lg:p-0">
                        <DialogPanel
                            style={{width: "550px"}}
                            className="relative transform rounded-lg bg-white text-left shadow-xl  transition-all lg:my-8 w-[calc(100%-62px)]">
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b-2">
                                <div className="lg:flex lg:items-start">
                                    <div className=" text-center lg:ml-4 lg:mt-0 lg:text-left w-full">
                                        <div className="flex justify-between w-full">
                                            <DialogTitle as="h3"
                                                         className="text-base font-semibold leading-6 text-gray-900">
                                                Add Credits
                                            </DialogTitle>
                                            <img className="text-blue-500 w-5" src={closeIcon}
                                                 onClick={() => setShow(false)} alt=""/>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="p-10">
                                <LabelWithInput
                                    label="Amount"
                                    placeholder=""
                                    value={String(value)}
                                    onChange={(e: InputEvent) => setValue(Number(e.target.value))}
                                    touched={isNum(Number(value))}
                                    errorText={error}
                                />
                            </div>

                            <div
                                className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                                <button onClick={() => setShow(false)}
                                        className="bg-[#6C757D] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Cancel
                                </button>
                                <button onClick={() => handleSubmit()}
                                        className="bg-[#0D6EFD] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Add
                                </button>
                            </div>
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </Transition>
    )
}

export default AddCreditsModal;

