import React, { Fragment, useRef } from "react";
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition } from "@headlessui/react";
import { XMarkIcon as CloseIcon } from "@heroicons/react/16/solid";
import thumbsUpImage from "@/assets/images/image-6.png";
import copyIcon from "@/assets/svg/copy.svg";
import useAuth from "@/hooks/useAuth";
import { Tooltip } from "react-tooltip";
import { notify } from "@/utils/notify";

interface MessageModalProps {
    isVisible: boolean;
    setIsVisible: (arg: boolean) => void;
    credentials: {
        username: string;
        password: string;
    };
}

const MessageModal: React.FC<MessageModalProps> = ({ isVisible, setIsVisible, credentials }) => {
    const { user } = useAuth();
    const cancelButtonRef = useRef(null);

    return (
        <Transition show={isVisible} as={Fragment}>
            <Dialog as="div" className="relative z-10" initialFocus={cancelButtonRef} onClose={setIsVisible}>
                <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center sm:items-center sm:p-0">
                        <DialogPanel
                            style={{ width: "100%", maxWidth: "750px" }}
                            className="relative transform rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 w-[calc(100%-32px)] sm:w-[calc(100%-62px)] mx-4 sm:mx-0"
                        >
                            <div className="bg-white px-4 py-2 sm:p-4 border-b-2">
                                <div className="sm:flex sm:items-start">
                                    <div className="text-center sm:mt-0 sm:text-left w-full">
                                        <div className="flex justify-between w-full">
                                            <DialogTitle as="h3" className="text-base font-semibold leading-6 text-gray-900">
                                                Success
                                            </DialogTitle>
                                            <CloseIcon className="h-6 w-6 text-gray-500 cursor-pointer" onClick={() => setIsVisible(false)} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="px-4 py-4 w-full flex flex-col items-center">
                                <img src={thumbsUpImage} alt="Success" className="mt-5 w-20 h-20 sm:w-64 sm:h-64" />
                                <h1 className="text-2xl sm:text-3xl mt-5 font-semibold text-[#54595E]">Success</h1>
                                <div className="flex gap-x-2 mt-2 text-[#54595E] text-center">
                                    <h3 className="font-semibold">{user?.name}</h3>
                                    <p>Account created successfully</p>
                                </div>
                                <div className="mt-4 w-full">
                                    <CopyClipboard credentials={credentials} />
                                </div>
                            </div>
                            <div className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                                <button onClick={() => setIsVisible(false)} className="bg-[#6C757D] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Close
                                </button>
                            </div>
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
};

export default MessageModal;

interface CredsTypes {
    credentials: {
        username: string;
        password: string;
    };
}

const CopyClipboard: React.FC<CredsTypes> = ({ credentials }) => {
    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(`username: ${credentials.username}\npassword: ${credentials.password}`);
            notify("Copied to clipboard");
        } catch (e) {
            console.log(e);
        }
    };
    const { username, password } = credentials;

    return (
        <div className="w-full sm:w-[700px] h-auto bg-[#E9ECEF] rounded-lg p-4 sm:p-6">
            <div className="w-full flex flex-row-reverse">
                <img
                    className="cursor-pointer branch-clipboard w-6 h-6"
                    onClick={copyToClipboard}
                    src={copyIcon}
                    alt="Copy Icon"
                />
                <Tooltip anchorSelect=".branch-clipboard">
                    Copy to clipboard
                </Tooltip>
            </div>
            <div className="text-[#54595E] text-sm sm:text-base flex flex-col gap-y-2 mt-4">
                <strong>Here are your account details:</strong>
                <div>
                    <p><strong className="mr-2">- Username:</strong>{username}</p>
                    <p><strong className="mr-2">- Password:</strong>{password}</p>
                </div>
                <p className="mt-2">
                    For security reasons, we recommend changing your password after your first login. You can do this by navigating to your profile settings.
                </p>
                <p className="mt-2 break-words">
                    <strong className="mr-2">- URL:</strong>
                    <a target="_blank" className="font-bold text-blue-900" href={import.meta.env.VITE_DIAGNOSTICS_PANEL_URL} rel="noreferrer">
                        {import.meta.env.VITE_DIAGNOSTICS_PANEL_URL}
                    </a>
                </p>
            </div>
        </div>
    );
};
