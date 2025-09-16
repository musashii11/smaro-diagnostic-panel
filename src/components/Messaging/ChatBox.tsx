import React, {
    forwardRef,
    KeyboardEventHandler,
    useImperativeHandle,
    useRef,
    useState,
} from "react";
import smileIcon from "@/assets/svg/smile.svg";
import uploadIcon from "@/assets/svg/paperclip.svg";
import micIcon from "@/assets/svg/mic.svg";
import dotIcon from "@/assets/svg/more-horizontal.svg";
import userIcon from "@/assets/icons/user.png";
import {ConversationTypes, MessageTypes} from "@/types";
import {isArray, isStr} from "@/utils/utils";
import {convertDbDateFormat} from "@/utils/date-time";

import {IoReturnDownBack} from "react-icons/io5";
import {useNavigate} from "react-router-dom";

interface ChatProps {
    content: string;
    timestamp: string;
}

const SenderChat: React.FC<ChatProps> = ({content, timestamp}) => {
    return (
        <div className="w-full flex justify-between mt-8">
            <div/>
            <div className="flex flex-col items-end">
                <p className="bg-gray-500 bg-opacity-20 p-3 mt-1 max-w-[50.063rem] rounded-tr-[20px] rounded-l-[20px] w-full text-[14px] font-semibold">
                    {JSON.parse(content)?.toString()}
                </p>
                <h1 className="text-[12px] font-normal mt-1">{convertDbDateFormat(timestamp)}</h1>
            </div>
        </div>
    );
};

const ReceiverChat: React.FC<ChatProps> = ({content, timestamp}) => {
    return (
        <div className="flex gap-x-4 mt-8 pl-3">
            <div>
                <img src={userIcon} className="w-8 h-8" alt=""/>
            </div>
            <div>
                <h1 className="text-[12px] font-normal">{convertDbDateFormat(timestamp)}</h1>
                <p className="bg-[#0094FF33] bg-opacity-20 p-3 mt-1 max-w-[50.063rem] rounded-bl-[20px] rounded-r-[20px] w-full text-[14px] font-semibold">
                    {JSON.parse(content)?.toString()}
                </p>
            </div>
        </div>
    );
};

interface ChatBoxProps {
    messages: MessageTypes[];
    conversation: ConversationTypes;
    sendMessage: (params: { conversation: ConversationTypes; message: string }) => void;
}

interface ChatBoxHandle {
    scrollToBottom: () => void;
}

const ChatBox = forwardRef<ChatBoxHandle, ChatBoxProps>(
    ({conversation, messages, sendMessage}, ref) => {
        const navigate = useNavigate();
        const [message, setMessage] = useState("");
        const chatContainerRef = useRef<HTMLDivElement>(null);

        useImperativeHandle(ref, () => ({
            scrollToBottom() {
                if (chatContainerRef.current) {
                    chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
                }
            },
        }));

        const handleKeyDown: KeyboardEventHandler<HTMLInputElement> = (e) => {
            if (!isStr(message)) {
                return;
            }
            if (e.key === "Enter") {
                const params = {
                    conversation: conversation,
                    message: message,
                };
                sendMessage(params);
                setMessage("");
                if (ref && typeof ref === "object" && ref.current) {
                    ref.current.scrollToBottom();
                }
            }
        };

        return (
            <div className="w-full h-[calc(90vh)] relative rounded-r-[12px]">
                <div className="flex items-center justify-start gap-x-3 sticky w-full bg-white top-0 h-10 py-8">
                    <div className="relative w-[5%]">
                        <img className="w-8 h-8 rounded-full" src={userIcon} alt=""/>
                        <span
                            className="bottom-0 left-5 absolute w-3 h-3 bg-green-400 border-2 border-white dark:border-gray-800 rounded-full"></span>
                    </div>
                    <div className="w-[95%] flex flex-row justify-between px-2">
                        <h1 className="text-1xl font-bold">{conversation.agent_name}</h1>
                        <IoReturnDownBack className="fill-black font-bold" onClick={() => navigate(-1)} size={22}/>
                    </div>
                </div>
                <div
                    ref={chatContainerRef}
                    className="mt-2 h-[calc(100%-15rem)] overflow-y-auto custom-scrollbar pr-2"
                >
                    {isArray(messages) &&
                        messages.map((item, index) => {
                            if (item.user_id === conversation.sender_id) {
                                return (
                                    <SenderChat
                                        key={index}
                                        content={item.message}
                                        timestamp={item.inserted_time.toISOString()}
                                    />
                                );
                            } else {
                                return (
                                    <ReceiverChat
                                        key={index}
                                        content={item.message}
                                        timestamp={item.inserted_time.toISOString()}
                                    />
                                );
                            }
                        })}
                </div>
                <div className="flex items-center justify-between gap-x-4 px-10 absolute bottom-5 left-0 right-0">
                    <div className="flex items-center w-full h-[3.063rem] px-5 gap-x-5 bg-[#E9E9E9] rounded-[40px]">
                        <img src={smileIcon} alt=""/>
                        <input
                            type="text"
                            value={message}
                            onKeyDown={handleKeyDown}
                            onChange={(e) => setMessage(e.target.value)}
                            className="w-full !bg-inherit outline-none"
                        />
                    </div>
                    <img src={micIcon} alt="" className="w-[1.5rem] cursor-pointer"/>
                    <img src={uploadIcon} alt="" className="w-[1.5rem] cursor-pointer"/>
                    <img src={dotIcon} alt="" className="w-[1.5rem] cursor-pointer"/>
                </div>
            </div>
        );
    }
);

ChatBox.displayName = "ChatBox";

export default ChatBox;
