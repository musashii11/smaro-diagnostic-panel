import React, {useEffect, useRef, useState} from "react";
import Layout from "@/shared/Layout";
import "./messaging.css";
import {io} from "socket.io-client";
import {api, SOCKET_SERVER_URL} from "@/api/api";
import useAuth from "@/hooks/useAuth";
import ChatBox from "@/components/Messaging/ChatBox";
import Conversation from "@/components/Messaging/Conversation";
import SearchInput from "@/components/Messaging/SearchInput";
import {ConversationTypes, MessageTypes} from "@/types";
import {showErrorToast} from "@/utils/notify";
import {isArray, isNum, isStr} from "@/utils/utils";
import {useLocation} from "react-router-dom";

const Messaging: React.FC = () => {
    const location = useLocation();
    const chatBoxRef = useRef<{ scrollToBottom: () => void }>(null);
    const {token, user} = useAuth();

    const [messages, setMessages] = useState<MessageTypes[]>([]);

    const [selected, setSelected] = useState<ConversationTypes>({
        agent_id: 0,
        agent_name: "",
        chat_category_id: 0,
        chat_conversation: "",
        comments: 0,
        conversation_status: 0,
        estatus: 0,
        id: 0,
        inserted_time: new Date(),
        rating: 0,
        receiver_id: 0,
        receiver_type: "",
        reference_id: 0,
        sender_id: 0,
        sender_name: "",
        sender_type: "",
        updated_time: new Date()
    });
    const [conversations, setConversations] = useState<ConversationTypes[]>([]);
    const [searchUser, setSearchUser] = useState<string>("");

    const handleConversationClick = (item: ConversationTypes) => {
        setSelected(item);
    };

    const getConversations = async (id: number, conversationId: number) => {
        try {
            const {
                status: apiStatus,
                data: apiData
            } = await api.get(api.endpoints.message.conversations + "/" + id, {});
            if (apiStatus === 200) {
                const {statusCode, data} = apiData;
                if (statusCode === 200) {
                    const filtered = data.filter((item: { id: number; }) => item.id === conversationId)
                    setConversations(filtered);
                    if (isArray(filtered)) {
                        setSelected(filtered[0]);
                    }
                } else {
                    setConversations([]);
                }
            }
        } catch (e) {
            setConversations([]);
        }
    };

    const handleSearch = (value: string) => {
        setSearchUser(value);
        if (value.length === 0) {
            setConversations([]);
        } else {
            setConversations([]);
        }
    };

    const sendMessage = (params: { conversation: ConversationTypes; message: string }) => {
        if (!params?.conversation?.id) {
            showErrorToast("Please select conversation to reply first");
            return;
        }

        if (!params?.conversation?.sender_id) {
            showErrorToast("Please select conversation to reply first");
            return;
        }

        try {
            const data = {
                ...params,
                user_id: params.conversation.sender_id,
                user_type: "agent",
                media_type: "",
                media_url: "",
            };
            const socket = io(SOCKET_SERVER_URL);
            socket.emit("send-message", data);
        } catch (e) {
            console.log(e);
        }
    };

    const fetchMessages = async () => {
        try {
            if (!isNum(selected.id)) {
                showErrorToast("Invalid conversation");
                return;
            }
            const {status: apiStatus, data: apiData} = await api.get(api.endpoints.message.get + "/" + selected.id, {});
            if (apiStatus === 200) {
                const {statusCode, data} = apiData;
                if (statusCode === 200) {
                    setMessages(data.filter((item: { message: any }) => isStr(item.message)));
                    if (chatBoxRef.current) {
                        setTimeout(() => {
                            chatBoxRef?.current?.scrollToBottom();
                        }, 100);
                    }
                } else {
                    setMessages([]);
                }
            }
        } catch (e) {
            setMessages([]);
        }
    };

    useEffect(() => {
        if (user.id && location?.state?.conversation?.id) {
            void (async () => {
                await getConversations(user.id, location?.state?.conversation?.id);
            })();
        }
    }, [user.id, location?.state?.conversation?.id]);

    useEffect(() => {
        if (!isNum(selected?.id)) {
            return;
        }
        const socket = io(SOCKET_SERVER_URL, {
            withCredentials: true,
            extraHeaders: {"token": token}
        });

        socket.on("connect", () => {
            console.log(socket.id);
        });

        socket.on("update-chat-list", async () => {
            await fetchMessages();
        });

        return () => {
            socket.disconnect();
        };

    }, [token, selected]);

    useEffect(() => {
        if (isNum(selected?.id)) {
            void (async () => {
                await fetchMessages();
            })();
        }

    }, [selected.id]);

    return (
        <Layout>
            <div className="p-4 pb-0">
                <div className="flex gap-x-2">
                    <div className="rounded-l-[12px] h-[calc(100vh-7rem)] p-2 bg-white relative w-fit">
                        <SearchInput value={searchUser} setValue={handleSearch}/>
                        <div className="mt-4 h-[calc(92vh-7rem)] overflow-y-auto custom-scrollbar pr-2">
                            {conversations.map((item, i) => (
                                <Conversation key={i} selected={selected} item={item}
                                              onClick={() => handleConversationClick(item)}/>
                            ))}
                        </div>
                    </div>
                    <div className="w-full">
                        <ChatBox ref={chatBoxRef} conversation={selected} messages={messages}
                                 sendMessage={sendMessage}/>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Messaging;
