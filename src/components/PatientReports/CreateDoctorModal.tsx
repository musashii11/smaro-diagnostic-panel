import React, {Fragment, useEffect, useRef, useState} from "react"

import * as Yup from "yup";
import {FormikValues, useFormik} from "formik";
import {Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition} from "@headlessui/react"
import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";

import {DoctorTypes, InputEvent} from "@/types";

import LabelWithInput from "@/components/Common/LabelWithInput";
import LabelSelectBox from "@/components/Common/LabelSelectBox";
import {api} from "@/api/api";
import {filterDigits, formatTitle, isNum} from "@/utils/utils";
import {isArray} from "lodash";


interface OwnProps {
    show: boolean;
    setShow: (value: boolean) => void;
    onSubmit: (params: DoctorTypes | FormikValues) => void;
    onClose: (type: "create" | "edit" | "delete") => void;
}

type Props = OwnProps;

const validationSchema = Yup.object().shape({
    client_id: Yup.string().required().label("Organisation"),
    branch_id: Yup.string().required().label("Branch"),
    doctor_name: Yup.string().required().label("Name"),
    mobile: Yup.string().required().length(10).label("Mobile"),
    email: Yup.string().required().email().label("Email"),
    gender: Yup.string().required().label("Gender").oneOf(["Male", "Female", "Others"]),
    age: Yup.number().optional().nullable().label("Age"),
    address: Yup.string().required().label(""),
    city: Yup.string().required().label("City"),
    state_id: Yup.number().required().label("State"),
});


const gender_options = [
    {
        label: "Male",
        value: "Male",
        color: "blue",
    },
    {
        label: "Female",
        value: "Female",
        color: "pink",
    },
    {
        label: "Others",
        value: "Others",
        color: "green",
    },
]

const CreateDoctorModal: React.FC<Props> = ({show, onSubmit, onClose}) => {
    const cancelButtonRef = useRef(null);
    const [organisations, setOrganisations] = useState([]);
    const [branches, setBranches] = useState([]);
    const [states, setStates] = useState<any[]>([]);
    const {values, touched, errors, setFieldValue, handleSubmit} = useFormik({
        validationSchema: validationSchema,
        initialValues: {
            client_id: 0,
            branch_id: 0,
            doctor_name: "",
            mobile: "",
            email: "",
            gender: "",
            age: 0,
            address: "",
            city: "",
            state_id: 0,
        },
        onSubmit: (params: DoctorTypes | FormikValues) => {
            onSubmit(params);
        }
    });


    const fetchOrganisations = async () => {
        try {
            const {status: apiStatus, data: apiData} = await api.get(api.endpoints.organisation.get, {});
            if (apiStatus === 200) {
                const {statusCode, data} = apiData;
                if (statusCode === 200) {
                    const filtered = data.map((item: { id: number; client_name: string; }) => {
                        return {
                            value: item.id,
                            label: formatTitle(item.client_name)
                        }
                    })
                    setOrganisations(filtered);
                }
            }
        } catch (e) {
            console.log(e);
        }
    }
    const fetchBranches = async (clientId: number) => {
        try {
            setBranches([]);
            void setFieldValue("branch_id", null);
            const {
                status: apiStatus,
                data: apiData
            } = await api.get(api.endpoints.branch.by_client_id + "/" + clientId, {});
            if (apiStatus === 200) {
                const {statusCode, data} = apiData;
                if (statusCode === 200) {
                    const filtered = data.map((item: { id: number; branch_name: string; }) => {
                        return {
                            value: item.id,
                            label: formatTitle(item.branch_name)
                        }
                    })
                    setBranches(filtered);
                }
            }
        } catch (e) {
            setBranches([]);
        }
    }

    const fetchAllStates = async () => {
        const {status, data: apiData} = await api.get(api.endpoints.state.get, {});
        if (status === 200) {
            const {statusCode, data} = apiData;
            if (statusCode === 200) {
                const state_list = data.map((item: { id: number; state_name: string; }) => {
                    return {
                        value: item.id,
                        label: item.state_name,
                    }
                })
                setStates(state_list);
            }
        }
    }

    const onChangeInputValue = (type: keyof DoctorTypes, e: InputEvent) => {
        let value = e.target.value
        if (type === "age" || type === "mobile") {
            value = filterDigits(value);
        }
        void setFieldValue(type, value);
    }


    useEffect(() => {
        void (async () => {
            await fetchAllStates();
            await fetchOrganisations();
        })();
    }, []);


    useEffect(() => {
        if (isNum(values.client_id)) {
            void (async () => {
                setBranches([]);
                void setFieldValue("branch_id", null);
                await fetchBranches(values.client_id);
            })();
        }

    }, [values.client_id]);

    useEffect(() => {
        if (isArray(branches) && isNum(values.branch_id)) {
            void setFieldValue("branch_id", values.branch_id);
        }

    }, [branches, values.branch_id]);

    const onSelectOption = (key: keyof DoctorTypes, item: { label: string, value: number, color: string }) => {
        void setFieldValue(key, item.value);
    }

    const onCloseFn = () => {
        return false;
    }


    return (
        <Transition appear show={show} as={Fragment}>
            <Dialog transition as="div" className="relative z-10 max-w-2xl" onClose={onCloseFn}
                    initialFocus={cancelButtonRef}>
                <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"/>
                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center lg:items-center lg:p-0">
                        <DialogPanel
                            style={{width: "850px"}}
                            className="relative transform rounded-lg bg-white text-left shadow-xl  transition-all lg:my-8 w-[calc(100%-62px)]">
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b-2">
                                <div className="lg:flex lg:items-start">
                                    <div className=" text-center lg:ml-4 lg:mt-0 lg:text-left w-full">
                                        <div className="flex justify-between w-full">
                                            <DialogTitle as="h3"
                                                         className="text-base font-semibold leading-6 text-gray-900">
                                                Add New Doctor
                                            </DialogTitle>
                                            <CloseIcon className="h-6 w-6 text-gray-500"
                                                       onClick={() => onClose("create")}/>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b">
                            </div>
                            <div className="px-4 p-1">

                                <h1 className="text-sm text-black font-bold mt-2 mb-4">Branch Information</h1>
                                <div
                                    className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                                    <LabelSelectBox
                                        label={"Organisation"}
                                        value={values.client_id}
                                        setValue={option => onSelectOption("client_id", option)}
                                        options={organisations}
                                        errorText={errors?.client_id}
                                        touched={touched.client_id}
                                    />
                                    <LabelSelectBox
                                        label={"Branch"}
                                        value={values.branch_id}
                                        setValue={option => onSelectOption("branch_id", option)}
                                        options={branches}
                                        errorText={errors?.branch_id}
                                        touched={touched.branch_id}
                                    />
                                </div>

                                <div>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Personal Information</h1>
                                    <div className="flex flex-col gap-y-4">
                                        <div
                                            className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                                            <LabelWithInput
                                                label="Name"
                                                onChange={(e: InputEvent) => onChangeInputValue("doctor_name", e)}
                                                value={values.doctor_name}
                                                touched={touched.doctor_name}
                                                errorText={errors.doctor_name}
                                            />
                                            <LabelWithInput
                                                label="Phone Number"
                                                onChange={(e: InputEvent) => onChangeInputValue("mobile", e)}
                                                value={values.mobile}
                                                touched={touched.mobile}
                                                errorText={errors.mobile}
                                            />
                                            <LabelWithInput
                                                label="Email"
                                                value={values.email}
                                                onChange={(e: InputEvent) => onChangeInputValue("email", e)}
                                                touched={touched.email}
                                                errorText={errors.email}
                                            />
                                            <LabelSelectBox
                                                label="Gender"
                                                value={values.gender}
                                                setValue={option => setFieldValue("gender", option.value)}
                                                options={gender_options}
                                                touched={touched.gender}
                                                errorText={errors.gender}
                                            />
                                        </div>
                                        <div
                                            className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                                            <LabelWithInput
                                                label="Age"
                                                value={values.age}
                                                onChange={(e: InputEvent) => onChangeInputValue("age", e)}
                                                touched={touched.age}
                                                errorText={errors.age}
                                            />
                                            <LabelWithInput
                                                label="address"
                                                onChange={(e: InputEvent) => onChangeInputValue("address", e)}
                                                value={values.address}
                                                touched={touched.address}
                                                errorText={errors.address}
                                            />
                                            <LabelWithInput
                                                label="City"
                                                onChange={(e: InputEvent) => onChangeInputValue("city", e)}
                                                value={values.city}
                                                touched={touched.city}
                                                errorText={errors.city}
                                            />
                                            <LabelSelectBox
                                                label="State"
                                                value={values.state_id}
                                                setValue={(option: {
                                                    value: number;
                                                }) => setFieldValue("state_id", option.value)}
                                                touched={touched.state_id}
                                                errorText={errors.state_id}
                                                options={states}
                                            />

                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div
                                className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                                <button onClick={() => onClose("create")}
                                        className="bg-[#6C757D] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Back
                                </button>
                                <button onClick={() => handleSubmit()}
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

export default CreateDoctorModal;

