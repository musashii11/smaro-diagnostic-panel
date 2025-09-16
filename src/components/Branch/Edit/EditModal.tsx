import React, {Fragment, useEffect, useRef, useState} from "react"
import {Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition} from "@headlessui/react"
import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";

import * as Yup from "yup";
import {FormikValues, useFormik} from "formik";

import LabelWithInput from "@/components/Common/LabelWithInput";
import LabelSelectBox from "@/components/Common/LabelSelectBox";
import CustomFileUpload from "@/components/Common/CustomFileUpload";
import {filterDigits, isArray, isNum} from "@/utils/utils";
import {BranchTypes, InputEvent} from "@/types";
import {api} from "@/api/api";
import useAuth from "@/hooks/useAuth";

interface OwnProps {
    show: boolean;
    branch: BranchTypes | FormikValues;
    onSubmit: (params: any) => any;
    onClose: (type: "create" | "edit") => void;
}

type Props = OwnProps;

const validationSchema = Yup.object().shape({
    branch_name: Yup.string().required().label("Name"),
    branch_type: Yup.string().required().label("Branch Type"),
    branch_address: Yup.string().min(3).required().label("Address"),
    contact_no: Yup.string().required().length(10).label("Number"),
    email: Yup.string().required().email().label("Email"),
    client_id: Yup.number().required().label("Organisation"),
    timing: Yup.string().optional().nullable().label("Timing"),
    tin: Yup.string().optional().nullable().label("Tin"),
    business_licence: Yup.string().optional().nullable().label("Business Licence"),
    hipaa: Yup.string().optional().nullable().label("HIPAA"),
});

const branch_type_options = [
    {
        label: "Hospital",
        value: "hospital",
        color: "black"
    }
    , {
        label: "Diagnostic Centre",
        value: "diagnostics",
        color: "black"
    },
    {
        label: "Dental Care Center",
        value: "dental",
        color: "black"
    },
    {
        label: "PACS Diagnostic Center",
        value: "PACS",
        color: "black"          
    }
];

const EditModal: React.FC<Props> = ({show, branch, onSubmit, onClose}) => {

    const {user} = useAuth();
    const {values, touched, errors, setFieldValue, handleSubmit} = useFormik({
        validationSchema: validationSchema,
        initialValues: {
            branch_name: "",
            branch_type: "",
            branch_address: "",
            contact_no: "",
            email: "",
            client_id: null,
            inserted_by: 0,
            timing: "",
            tin: "",
            business_licence: "",
            hipaa: "",
            report_header: "",
            report_footer: ""
        },
        onSubmit: (params: BranchTypes | FormikValues) => {
            onSubmit(params);
        }
    });

    const [organisations, setOrganisations] = useState([]);

    const cancelButtonRef = useRef(null)


    const onSetInputValue = (type: keyof BranchTypes, e: InputEvent) => {
        let value = e.target.value
        if (type === "contact_no") {
            value = filterDigits(value);
            if (value.length > 10) {
                value = value.slice(0, 10);
            }
        }
        void setFieldValue(type, value)

    }
    const fetchOrganisations = async () => {
        try {
            const {status: apiStatus, data: apiData} = await api.get(api.endpoints.organisation.get, {});
            if (apiStatus === 200) {
                const {statusCode, data} = apiData;
                if (statusCode === 200) {
                    const filtered = data.map((item: { id: number; client_name: string; }) => {
                        return {
                            value: item.id,
                            label: item.client_name
                        }
                    })
                    setOrganisations(filtered);
                }
            }
        } catch (e) {
            console.log(e);
        }
    }

    const onChangeOption = (key: keyof BranchTypes, item: { label: string, value: string, color: string }) => {
        void setFieldValue(key, item.value)
    }


    useEffect(() => {
        void (async () => {
            await fetchOrganisations();
        })();
    }, []);

    useEffect(() => {
        if (branch) {
            void (async () => {
                await setFieldValue("branch_name", branch.branch_name);
                await setFieldValue("branch_type", branch.branch_type);
                await setFieldValue("branch_address", branch.branch_address);
                await setFieldValue("contact_no", branch.contact_no);
                await setFieldValue("email", branch.email);
                await setFieldValue("client_id", branch.client_id);
                await setFieldValue("timing", branch.timing);
                await setFieldValue("tin", branch.tin);
                await setFieldValue("business_licence", branch.business_licence);
                await setFieldValue("hipaa", branch.hipaa);
            })();
        }

    }, [branch]);


    useEffect(() => {
        if (isArray(organisations) && isNum(user?.client_id)) {
            void setFieldValue("client_id", user?.client_id);
        }


    }, [organisations, user]);


    return (
        <Transition show={show} as={Fragment}>
            <Dialog as="div" className="relative z-10 max-w-2xl" initialFocus={cancelButtonRef}
                    onClose={() => onClose("create")}>
                <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"/>

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center lg:items-center lg:p-0">
                        <DialogPanel
                            style={{width: "1000px"}}
                            className="relative transform rounded-lg bg-white text-left shadow-xl  transition-all lg:my-8 w-[calc(100%-62px)]">
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b-2">
                                <div className="lg:flex lg:items-start">
                                    <div className="text-center lg:mt-0 lg:text-left w-full">
                                        <div className="flex justify-between w-full">
                                            <DialogTitle as="h3"
                                                         className="text-base font-semibold leading-6 text-gray-900">
                                                Edit Diagnostic Branch
                                            </DialogTitle>
                                            <CloseIcon className="h-6 w-6 text-gray-500"
                                                       onClick={() => onClose("edit")}/>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b">
                                <h6 className="text-gray-600 font-medium">Step 1 of 3</h6>
                                <span className="text-gray-400 font-medium text-base">Center Information , Medical Credentials</span>
                            </div>
                            <div className="px-4 p-1">
                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Branch Information</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-y-4 gap-x-4">
                                        <LabelWithInput
                                            value={values.branch_name}
                                            onChange={(e: InputEvent) => onSetInputValue("branch_name", e)}
                                            label="Name"
                                            errorText={errors?.branch_name}
                                            touched={touched.branch_name}
                                        />
                                        <LabelSelectBox
                                            label={"Branch Type"}
                                            value={values.branch_type}
                                            setValue={option => onChangeOption("branch_type", option)}
                                            options={branch_type_options}
                                            errorText={errors?.branch_type}
                                            touched={touched.branch_type}
                                        />
                                        <LabelSelectBox
                                            label={"Organisation"}
                                            value={values.client_id}
                                            setValue={option => onChangeOption("client_id", option)}
                                            options={organisations}
                                            errorText={errors?.client_id}
                                            touched={touched.client_id}
                                            disabled={true}
                                        />
                                        <LabelWithInput
                                            value={values.email}
                                            onChange={(e: InputEvent) => onSetInputValue("email", e)}
                                            label="email"
                                            errorText={errors?.email}
                                            touched={touched.email}
                                        />
                                        <LabelWithInput
                                            value={values.contact_no}
                                            onChange={(e: InputEvent) => onSetInputValue("contact_no", e)}
                                            label="Phone Number"
                                            errorText={errors?.contact_no}
                                            touched={touched.contact_no}
                                        />
                                        <LabelWithInput
                                            value={values.branch_address}
                                            onChange={(e: InputEvent) => onSetInputValue("branch_address", e)}
                                            label="Address"
                                            errorText={errors?.branch_address}
                                            touched={touched.branch_address}
                                        />
                                        <LabelWithInput
                                            value={values.timing}
                                            onChange={(e: InputEvent) => onSetInputValue("timing", e)}
                                            label="timing"
                                            errorText={errors?.timing}
                                            touched={touched.timing}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Legal and Compliance
                                        Information</h1>

                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-y-4 gap-x-4">
                                        <div>
                                            <CustomFileUpload
                                                label="Tin"
                                                value={values.tin}
                                                setValue={file => setFieldValue("tin", file)}
                                                errorText={errors.tin}
                                            />
                                        </div>
                                        <div>
                                            <CustomFileUpload
                                                label="Business License"
                                                value={values.business_licence}
                                                setValue={file => setFieldValue("business_licence", file)}
                                                errorText={errors.business_licence}
                                            />
                                        </div>
                                        <div>
                                            <CustomFileUpload
                                                label="HIPAA"
                                                value={values.hipaa}
                                                setValue={file => setFieldValue("hipaa", file)}
                                                errorText={errors.hipaa}
                                            />
                                        </div>
                                    </div>

                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Report Information</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-y-4 gap-x-4">
                                        <div>
                                            <CustomFileUpload
                                                errorText={errors.report_header}
                                                label="Report Header"
                                                value={values.report_header}
                                                setValue={file => setFieldValue("report_header", file)}
                                            />
                                        </div>
                                        <div>
                                            <CustomFileUpload
                                                label="Report Footer"
                                                value={values.report_footer}
                                                setValue={file => setFieldValue("report_footer", file)}
                                                errorText={errors.report_footer}
                                            />
                                        </div>
                                    </div>

                                </div>
                            </div>
                            <div
                                className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                                <button onClick={() => onClose("edit")}
                                        className="bg-[#6C757D] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Close
                                </button>
                                <button type="button" onClick={() => handleSubmit()}
                                        className="bg-[#0D6EFD] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Next
                                </button>
                            </div>
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </Transition>
    )
}

export default EditModal;
