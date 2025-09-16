import React from "react";
import { FiEdit } from "react-icons/fi";
import { MdOutlineRemoveRedEye, MdToggleOn, MdToggleOff  } from "react-icons/md";
import { RiDeleteBin6Line } from "react-icons/ri";
const iconSize = 15

interface ActionProps {
    item:any;
    onPressActionBtn:(action:any,params:any)=>void;

}

const Actions:React.FC<ActionProps> = ({item,onPressActionBtn}) => {
  return (
    <div className="flex items-center gap-x-1">
      <button onClick={()=>onPressActionBtn("view",item)} className="bg-[#45197F] hidden items-center justify-center p-1.5 rounded-lg">
        <MdOutlineRemoveRedEye className="fill-white" size={iconSize}/>
      </button>
      <button disabled={item.estatus===0}  onClick={()=>onPressActionBtn("edit",item)} className={`${item.estatus===1? "bg-[#0D6EFD]" : "bg-gray-200"} flex items-center justify-center p-1.5 rounded-lg`}>
        <FiEdit className="stroke-white" size={iconSize}/>
      </button>
        <button onClick={()=>{onPressActionBtn("change-status",item)}} className="bg-green-600 flex items-center justify-center p-1.5 rounded-lg">
           {item.estatus===1 ? <MdToggleOn className="fill-white" size={iconSize} /> : <MdToggleOff className="stroke-white" size={iconSize} />}
        </button>
         <button onClick={()=>onPressActionBtn("delete",item)} className="bg-red-600 flex items-center justify-center p-1.5 rounded-lg">
          <RiDeleteBin6Line className="fill-white" size={iconSize}/>
        </button>
    </div>
  )
}

export default Actions;
