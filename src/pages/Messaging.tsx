import React, {useState} from "react";
import Layout from "@/shared/Layout"
import searchIcon from "../assets/svg/searchMessages.svg"
import userImg from "../assets/images/unsplash_hh3ViD0r0Rc.png"
import classNames from "classnames"
import notificationIcon from "../assets/svg/bell.svg"
import contactsIcon from "../assets/svg/users.svg"
import settingsIcon from "../assets/svg/settings.svg"
import smileIcon from "../assets/svg/smile.svg"
import uploadIcon from "../assets/svg/paperclip.svg"
import micIcon from "../assets/svg/mic.svg"
import dotIcon from "../assets/svg/more-horizontal.svg"


const Messaging = () => {
    const [selectedUser, setSelectedUser] = useState<string>(Users[0]);

    const handleUserClick = (user: string) => {
        setSelectedUser(user);
    };

    return (
        <Layout>
            <div className="p-4">
                <div className="flex gap-x-2">
                    <div className="p-6 rounded-l-[12px] h-[calc(100vh-7rem)] px-8 bg-white relative w-fit ">
                        <SearchInput/>
                        <div className="mt-14">
                            {
                                Users.map((user, i) => (
                                    <User key={i} selectedUser={selectedUser} user={user}
                                          onClick={() => handleUserClick(user)}/>
                                ))
                            }
                        </div>
                        <div
                            className="flex items-center text-[14px] font-normal justify-between absolute bottom-4 right-0 left-0 px-10 w-full">
                            <div className="flex flex-col gap-y-2 items-center w-fit">
                                <div>
                                    <img src={notificationIcon} alt=""/>

                                </div>
                                <h1>Notifications</h1>
                            </div>
                            <div className="flex gap-y-2 flex-col items-center w-fit">
                                <div>
                                    <img src={contactsIcon} alt=""/>
                                </div>
                                <h1>Contacts</h1>
                            </div>
                        </div>
                    </div>
                    <div className="w-full">
                        <ChatBox user={selectedUser}/>
                    </div>
                </div>
            </div>
        </Layout>
    )
}

export default Messaging

const ChatBox = ({user}: { user?: string; }) => {
    return (
        <div className="w-full h-[calc(100vh-7rem)] relative  px-10 rounded-r-[12px]">
            <div className="flex items-center gap-x-3 sticky w-full bg-white top-0 h-10 py-10">
                <div className="w-4 h-4 bg-green-400 rounded-full"/>
                <h1 className="text-2xl font-bold">{user}</h1>
                <img src={settingsIcon} alt=""/>
            </div>
            <div className="mt-10 h-[calc(100%-15rem)] overflow-y-auto">
                {
                    user && chatData[user].map((userData, index) => {
                        if (userData.sender) {
                            return <SenderChat key={index} content={userData.content} timestamp={userData.timeStamp}/>

                        } else {
                            return <ReceiverChat key={index} content={userData.content} timestamp={userData.timeStamp}/>
                        }
                    })
                }
            </div>
            <div className="flex items-center justify-between gap-x-4 px-10 absolute bottom-5 left-0 right-0">
                <div className="flex items-center w-full h-[4.063rem] px-5 gap-x-5 bg-[#E9E9E9] rounded-[40px]">
                    <img src={smileIcon} alt=""/>
                    <input type="text" className="w-full !bg-inherit outline-none"/>
                </div>
                <img src={micIcon} alt=""/>
                <img src={uploadIcon} width={40} alt=""/>
                <img src={dotIcon} alt=""/>
            </div>
        </div>
    )
}

interface ChatProps {
    content?: string;
    timestamp?: string;
}

const SenderChat: React.FC<ChatProps> = ({content, timestamp}) => {
    return (
        <div className="w-full flex justify-between mt-8">
            <div/>
            <div className="flex flex-col items-end">
                <h1 className="text-[14px] font-normal">{timestamp}</h1>
                <p className="bg-gray-500 bg-opacity-20 p-4 mt-1 max-w-[50.063rem] rounded-tr-[20px] rounded-l-[20px] w-full">{content}</p>
            </div>
        </div>
    )
}

const ReceiverChat: React.FC<ChatProps> = ({content, timestamp}) => {
    return (
        <div className="flex gap-x-4 mt-8">
            <div>
                <img src={userImg} className="max-w-16" alt=""/>
            </div>
            <div>
                <h1 className="text-[14px] font-normal">{timestamp}</h1>
                <p className="bg-[#0094FF33] bg-opacity-20 p-4 mt-1 max-w-[50.063rem] rounded-bl-[20px] rounded-r-[20px] w-full">{content}</p>
            </div>
        </div>
    )
}

const SearchInput = () => {
    return (
        <div className="flex items-center justify-between w-[21.563rem]  bg-[#E9E9E9]  h-[3.25rem] rounded-[40px] px-5">
            <input placeholder="Persons, Chats" type="text"
                   className="!bg-inherit text-black placeholder:text-black outline-none bg-none"/>
            <img src={searchIcon} alt=""/>
        </div>
    )
}

interface UserProps {
    user: string;
    onClick?: () => void;
    selectedUser?: string;
}

const User: React.FC<UserProps> = ({user, onClick, selectedUser}: UserProps) => {

    return (
        <div onClick={onClick}>
            <div
                className={classNames("flex items-center justify-between gap-x-3  bg-opacity-20 p-3 cursor-pointer rounded-2xl", selectedUser === user && "bg-[#0094FF33]")}>
                <div className="flex items-center gap-x-3">
                    <img src={userImg} alt="" className=""/>
                    <h1 className="text-[18px] font-bold">{user}</h1>
                </div>
                <h3 className="text-[14px] font-normal ml-4">11:04</h3>
            </div>
        </div>
    )
}

const Users = [
    "Raul Fernandez",
    "Alice Johnson",
    "Bob Smith"
]


type ChatDataType = Record<string, {
    sender: boolean;
    content: string;
    timeStamp: string;
}[]>;

const chatData: ChatDataType = {
    "Raul Fernandez": [
        {
            sender: false,
            content: "Hii there!",
            timeStamp: "10:16",
        },
        {
            sender: true,
            content: "Hey! How are you?",
            timeStamp: "10:26",
        },
        {
            sender: false,
            content: "I am good, thanks! How about you?",
            timeStamp: "10:30",
        },
        // Add more messages for Raul if needed
    ],
    "Alice Johnson": [
        {
            sender: false,
            content: "Hello!",
            timeStamp: "11:30",
        },
        {
            sender: true,
            content: "Hi Alice! How's your day going?",
            timeStamp: "11:35",
        },
        {
            sender: false,
            content: "It's going well. Just working on some projects.",
            timeStamp: "11:40",
        },
        // Add more messages for Alice if needed
    ],
    "Bob Smith": [
        {
            sender: false,
            content: "Hey Bob!",
            timeStamp: "12:45",
        },
        {
            sender: true,
            content: "Hi there! What's up?",
            timeStamp: "12:50",
        },
        {
            sender: false,
            content: "Not much, just relaxing. How about you?",
            timeStamp: "12:55",
        },
        // Add more messages for Bob if needed
    ],
    "Eva Martinez": [
        {
            sender: true,
            content: "Hey Eva! How's it going?",
            timeStamp: "14:10",
        },
        {
            sender: false,
            content: "Hi! It's going great. Just finished a workout.",
            timeStamp: "14:15",
        },
        {
            sender: true,
            content: "That's awesome! I need to start working out too.",
            timeStamp: "14:20",
        },
        // Add more messages for Eva if needed
    ],
    // Add more users and their messages as needed
};
