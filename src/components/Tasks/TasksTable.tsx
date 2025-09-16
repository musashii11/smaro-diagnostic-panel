import React, {useState} from "react";
import "./TasksTable.css";
import eyeIcon from "@/assets/svg/eye.svg"
import trashIcon from "@/assets/svg/trash-alt.svg"
import editIcon from "@/assets/svg/edit.svg"
import PreviewTasks from "./PreviewTasks";
import EditTasksModal from "./EditTasksModal";
import DeleteTasks from "./DeleteTasks";

const TasksTable: React.FC = () => {
    return (
        <table className="overflow-hidden ">
            <thead>
            <tr className="h-[68.7px] !bg-white">
                {
                    ColumnData.map((text, index) => {
                        return (
                            <TableColumn text={text} key={index}/>
                        )
                    })
                }
            </tr>
            </thead>
            <tbody>
            {
                dummyData.map((row: dummyDataType, index) => {
                    return (
                        <TableRow key={index} row={row} index={index}/>
                    )
                })
            }
            </tbody>
        </table>
    );
};

export default TasksTable;

const TableColumn = ({text}: { text: string }) => {
    return (
        <th className="text-[16px] font-extrabold px-5">{text}</th>
    )
}

const ColumnData = [
    "ID",
    "Assignee Name"
    , "Due Date"
    , "Priority"
    , "Status"
    , "Comments"
    , "Actions"
]

const TableRow = ({row, index}: { row: dummyDataType, index: number }) => {
    const [previewModal, setPreviewModal] = useState(false)
    const [editTasksModal, setEditTasksModal] = useState(false)
    const [deleteTasksModal, setDeleteTasksModal] = useState(false)
    return (
        <tr className="h-[67.3px]">
            <td className="px-5 text-[16px] font-extrabold ">{index + 1}</td>
            <td className="px-5">{row.assigneeName}</td>
            <td className="px-5">
                <p>{row.dueDate.date}</p>
                <p className="text-sm text-[#54595E]">{row.dueDate.time}</p>
            </td>
            <td className="px-5">{<Priority priority={row.prority}/>}</td>
            <td className="px-5"><StatusLabel label={row.status}/></td>
            <td className="px-5">{row.comments}</td>
            <td className=" ">
                <div className="flex text-center items-center justify-center gap-x-4">
                    <img onClick={() => setPreviewModal(true)} className="cursor-pointer" src={eyeIcon}/>
                    <img onClick={() => setEditTasksModal(true)} className="cursor-pointer" src={editIcon}/>
                    <img onClick={() => setDeleteTasksModal(true)} className="cursor-pointer" src={trashIcon}/>
                </div>
            </td>
            {
                previewModal && <PreviewTasks data={row} show={previewModal} setShow={setPreviewModal}/>
            }
            {
                editTasksModal && <EditTasksModal data={row} show={editTasksModal} setShow={setEditTasksModal}/>
            }
            {
                deleteTasksModal && <DeleteTasks show={deleteTasksModal} setShow={setDeleteTasksModal}/>
            }
        </tr>
    );
};

const priorityColors: any = {
    High: {
        textColor: "#343A40",
        bgColor: "#FFC107"
    },
    Low: {
        textColor: "#FFFFFF",
        bgColor: "#6C757D"
    },
    Medium: {
        textColor: "#FFFFFF",
        bgColor: "#0D6EFD"
    }
}


const Priority = ({priority}: { priority: string }) => {
    return (
        <div className="flex justify-center items-center w-[4.313rem] h-[1.625rem] rounded"
             style={{backgroundColor: priorityColors[priority].bgColor, color: priorityColors[priority].textColor}}>
            <p className="capitalize text-sm font-semibold">{priority}</p>
        </div>
    )
}

const statusConstantsColors: any = {
    Pending: {
        textColor: "#664D03",
        bgColor: "#FFF3CD"
    },
    Completed: {
        textColor: "#0A3622",
        bgColor: "#D1E7DD"
    },
    Reported: {
        textColor: "#58151C",
        bgColor: "#F8D7DA"
    }
}


const StatusLabel = ({label}: { label: string }) => {
    return (
        <div className="flex px-2 justify-center items-center w-fit h-[1.625rem] rounded" style={{
            backgroundColor: statusConstantsColors[label].bgColor,
            color: statusConstantsColors[label].textColor
        }}>
            <p className="capitalize text-sm font-semibold">{label}</p>
        </div>
    )
}

export interface dummyDataType {
    assigneeName: string;
    dueDate: {
        date: string;
        time: string;
    },
    prority: "High" | "Low" | "Medium",
    status: "Pending" | "Completed" | "Reported",
    comments?: string;
}

type dummyDataTypeArray = dummyDataType[]

const dummyData: dummyDataTypeArray = [
    {
        assigneeName: "Bonnie Barstow"
        , dueDate: {
            date: "Jan 20,2024"
            , time: "12:34 pm"
        },
        prority: "High"
        , status: "Pending"
        ,
    },
    {
        assigneeName: "Bonnie Barstow"
        , dueDate: {
            date: "Jan 20,2024"
            , time: "12:34 pm"
        },
        prority: "Low"
        , status: "Completed"
        , comments: "found the left brain middle part"
    },
    {
        assigneeName: "Bonnie Barstow"
        , dueDate: {
            date: "Jan 20,2024"
            , time: "12:34 pm"
        },
        prority: "Medium"
        , status: "Reported"
        ,
    }
]
