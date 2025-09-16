import React from "react";
import Layout from "../../shared/Layout"
import LabelContainer from "@/components/Common/LabelContainer"
import Select from "@/components/Common/Select"
import Accordion from "./Accordion"


const CreateTemplate: React.FC = () => {
    return (
        <Layout>
            <div className="mx-12 my-6 flex flex-wrap gap-5 ">
                <div className="flex justify-between w-full">
                    <input type="text"
                           className="w-[20.375rem] h-[3rem] border text-base border-gray-300 px-4 rounded-[6px] outline-none"
                           placeholder="Template Name"/>
                    <button className="bg-[#0D6EFD] rounded-[4px] text-white text-base font-semibold px-6 py-[10px]">
                        Save
                    </button>
                </div>
                <div className="flex flex-wrap w-full justify-between">
                    <Accordion/>
                    <Box/>
                </div>
            </div>
        </Layout>
    )
}

export default CreateTemplate


const Box = () => {
    return (
        <div
            className="w-[31.188rem] flex flex-col gap-y-6 h-[33.75rem] border border-gray-300 rounded-[6px] bg-white mt-4 p-5">
            <h1 className="text-[1.25rem] font-bold text-[#343A40]">Headache</h1>
            <LabelContainer label="Label">
                <textarea placeholder="Write a note"
                          className="h-[7.125rem] p-4 bg-white  border border-gray-300 w-full"/>
            </LabelContainer>
            <LabelContainer label="Since">
                <Select label="5 Days" width="28.188" onChange={() => {
                }} options={[]}/>
            </LabelContainer>
            <LabelContainer label="Severity">
                <div className="flex flex-col gap-y-3">
                    <div>
                        <input type="radio" name="mild" id="mild" className="!w-3 !h-3"/>
                        <label htmlFor="mild" className="ml-2">Mild</label>

                    </div>
                    <div>
                        <input type="radio" name="moderate" id="moderate" className="!w-3 !h-3"/>
                        <label htmlFor="moderate" className="ml-2">Moderate</label>

                    </div>
                    <div>
                        <input type="radio" name="severe" id="severe" className="!w-3 !h-3"/>
                        <label htmlFor="severe" className="ml-2">Severe</label>

                    </div>
                </div>
            </LabelContainer>
        </div>
    )
}
