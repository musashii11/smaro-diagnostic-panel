import React, {Fragment, useRef} from "react"
import {Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition} from "@headlessui/react"
import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";
import thumbsUpImage from "@/assets/images/image-6.png"
import {FiCopy} from "react-icons/fi";
import useAuth from "@/hooks/useAuth";

interface MessageModalProps {
    isVisible: boolean;
    setIsVisible: (arg: boolean) => void;
    credentials: {
        username: string;
        password: string;
    }
}

const MessageModal: React.FC<MessageModalProps> = ({isVisible, setIsVisible, credentials}) => {
    const {user} = useAuth();
    const cancelButtonRef = useRef(null);

    return (
        <Transition show={isVisible} as={Fragment}>
            <Dialog as="div" className="relative z-10 max-w-2xl" initialFocus={cancelButtonRef} onClose={setIsVisible}>
                <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"/>

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center lg:items-center lg:p-0">
                        <DialogPanel
                            style={{width: "1200px"}}
                            className="relative transform rounded-lg bg-white text-left shadow-xl  transition-all lg:my-8 w-[calc(100%-62px)]">
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b-2">
                                <div className="lg:flex lg:items-start">
                                    <div className="text-center  lg:mt-0 lg:text-left w-full">
                                        <div className="flex justify-between w-full">
                                            <DialogTitle as="h3"
                                                         className="text-base font-semibold leading-6 text-gray-900">
                                                Success
                                            </DialogTitle>
                                            <CloseIcon className="h-6 w-6 text-gray-500"
                                                       onClick={() => setIsVisible(false)}/>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="px-4 p-1 w-full flex flex-col items-center">
                                <img src={thumbsUpImage} height={250} width={250} alt="" className="mt-5"/>
                                <h1 className="text-3xl mt-5 font-semibold text-[#54595E]">Success</h1>
                                <div className="flex gap-x-2 mt-2 text-[#54595E]">
                                    <h3 className="font-semibold">{user?.name}</h3>
                                    <p>Account created successfully</p>
                                </div>
                                <div className="mt-4">
                                    <CopyClipboard credentials={credentials}/>
                                </div>
                            </div>
                            <div
                                className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                                <button onClick={() => setIsVisible(false)}
                                        className="bg-[#6C757D] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Close
                                </button>
                            </div>
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </Transition>
    )
}

export default MessageModal;

interface CredsTypes {
    credentials: {
        username: string;
        password: string;
    }

}

const CopyClipboard: React.FC<CredsTypes> = ({credentials}) => {

    const {username, password} = credentials
    return (
        <div className="w-[700px] h-[225px] bg-[#E9ECEF] rounded-lg">
            <div className="w-full flex flex-row-reverse p-3">
                <FiCopy/>
            </div>
            <div className="text-[#54595E] text-base flex flex-col gap-y-2 ml-10 w-[550px]">
                <strong>Here are clients account details:</strong>
                <div>
                    <p><strong className="mr-2">-Username</strong>{username}</p>
                    <p><strong className="mr-2">-Password</strong>{password}</p>
                </div>
                <p>
                    For security reasons, we recommend changing your password after your first login. You can do this by
                    navigation to your profile settings.</p>
                <p>
                    <strong className="mr-2">-URL</strong>
                    <a target="_blank" className="font-bold text-blue-900" href={import.meta.env.VITE_FRONT_PANEL_URL}
                       rel="noreferrer">{import.meta.env.VITE_FRONT_PANEL_URL}</a>
                </p>
            </div>
        </div>
    )
}
