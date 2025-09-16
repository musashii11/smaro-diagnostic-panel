import React, {Fragment, useEffect, useRef, useState} from "react"

import * as Yup from "yup";
import {FormikValues, useFormik} from "formik";
import {Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition} from "@headlessui/react"
import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";

import {DoctorTypes, InputEvent} from "@/types";

import LabelWithInput from "@/components/Common/LabelWithInput";
import CustomFileUpload from "@/components/Common/CustomFileUpload";
import LabelSelectBox from "@/components/Common/LabelSelectBox";
import {api} from "@/api/api";
import {filterDigits, formatTitle, isNum} from "@/utils/utils";
import {isArray} from "lodash";

interface OwnProps {
    show: boolean;
    setShow: (value: boolean) => void;
    doctor: DoctorTypes | FormikValues
    goToNext: (params: DoctorTypes | FormikValues) => void;
    onClose: (type: "create" | "edit" | "delete") => void;
}

type Props = OwnProps;

const validationSchema = Yup.object().shape({
    client_id: Yup.string().required().label("Organisation"),
    branch_id: Yup.string().required().label("Branch"),
    doctor_name: Yup.string().required().label("Name"),
    doctor_image: Yup.string().optional().nullable().label("Profile Image"),
    mobile: Yup.string().required().length(10).label("Mobile"),
    email: Yup.string().required().email().label("Email"),
    gender: Yup.string().required().label("Gender").oneOf(["Male", "Female", "Others"]),
    age: Yup.number().required().label("Age"),
    address: Yup.string().required().label(""),
    city: Yup.string().required().label("City"),
    medical_degree_id: Yup.number().optional().nullable().label("Medical Degree"),
    medical_college_id: Yup.number().optional().nullable().label("Medical College"),
    medical_council_id: Yup.number().optional().nullable().label("Medical Council"),
    state_id: Yup.number().required().label("State"),
    medical_degree_file: Yup.string().optional().nullable().label("Medical Degree"),
    board_cert_file: Yup.string().optional().nullable().label("Board Certifications"),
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

const EditModal: React.FC<Props> = ({show, goToNext, doctor, onClose}) => {

    const cancelButtonRef = useRef(null);
    const [organisations, setOrganisations] = useState([]);
    const [branches, setBranches] = useState([]);
    const [states, setStates] = useState<any[]>([]);
    const [medicalColleges, setMedicalColleges] = useState<any[]>([]);
    const [medicalCouncils, setMedicalCouncils] = useState<any[]>([]);
    const [medicalDegrees, setMedicalDegrees] = useState<any[]>([]);
    const {values, touched, errors, setFieldValue, handleSubmit} = useFormik({
        validationSchema: validationSchema,
        initialValues: {
            client_id: 0,
            branch_id: 0,
            doctor_name: "",
            doctor_image: "",
            mobile: "",
            email: "",
            gender: "",
            age: 0,
            address: "",
            city: "",
            state_id: 0,
            medical_degree_id: 0,
            medical_college_id: 0,
            medical_council_id: 0,
            medical_degree_file: "",
            board_cert_file: "",
        },
        onSubmit: (params: DoctorTypes | FormikValues) => {
            goToNext(params);
        }
    });

    const fetchAllMedicalCouncils = async () => {
        const {status, data: apiData} = await api.get(api.endpoints.medical_council.get, {});
        if (status === 200) {
            const {statusCode, data} = apiData;
            if (statusCode === 200) {
                const council_list = data.map((item: { id: number; medical_council: string; }) => {
                    return {
                        value: item.id,
                        label: item.medical_council,
                    }
                })
                setMedicalCouncils(council_list);
            }
        }
    };
    const fetchAllMedicalColleges = async () => {
        const {status, data: apiData} = await api.get(api.endpoints.medical_colleges.get, {});
        if (status === 200) {
            const {statusCode, data} = apiData;
            if (statusCode === 200) {
                const college_list = data.map((item: { id: number; medical_college: string; }) => {
                    return {
                        value: item.id,
                        label: item.medical_college,
                    }
                })
                setMedicalColleges(college_list);
            }
        }
    };

    const fetchAllMedicalDegrees = async () => {
        const {status, data: apiData} = await api.get(api.endpoints.medical_degree.get, {});
        if (status === 200) {
            const {statusCode, data} = apiData;
            if (statusCode === 200) {
                const degree_list = data.map((item: { id: number; medical_degree: string; }) => {
                    return {
                        value: item.id,
                        label: item.medical_degree,
                    }
                })
                setMedicalDegrees(degree_list);
            }
        }
    };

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

    const onSelectOption = (key: keyof DoctorTypes, item: { label: string, value: number, color: string }) => {
        void setFieldValue(key, item.value);
    }

    const onChangeInputValue = (type: keyof DoctorTypes, e: InputEvent) => {
        let value = e.target.value
        if (type === "age" || type === "mobile") {
            value = filterDigits(value);
            if (value.length > 10) {
                value = value.slice(0, 10);
            }
        }
        void setFieldValue(type, value);
    }


    useEffect(() => {
        void (async () => {
            await fetchAllStates();
            await fetchAllMedicalColleges();
            await fetchAllMedicalCouncils();
            await fetchAllMedicalDegrees();
            await fetchOrganisations();
        })();
    }, []);


    useEffect(() => {
        if (doctor) {
            void (() => {
                void setFieldValue("doctor_name", doctor.doctor_name);
                void setFieldValue("doctor_image", doctor.doctor_image);
                void setFieldValue("mobile", doctor.mobile);
                void setFieldValue("email", doctor.email);
                void setFieldValue("gender", doctor.gender);
                void setFieldValue("age", Number(doctor.age));
                void setFieldValue("address", doctor.address);
                void setFieldValue("city", doctor.city);
                void setFieldValue("medical_degree_id", doctor.medical_degree_id);
                void setFieldValue("medical_college_id", doctor.medical_college_id);
                void setFieldValue("medical_council_id", doctor.medical_council_id);
                void setFieldValue("state_id", doctor.state_id);
                void setFieldValue("medical_degree_file", doctor.medical_degree_file);
                void setFieldValue("board_cert_file", doctor.board_cert_file);
                void setFieldValue("client_id", doctor.client_id);
                void setFieldValue("branch_id", doctor.branch_id);
            })();
        }

    }, [doctor]);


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
        if (isArray(branches) && isNum(doctor.branch_id)) {
            void setFieldValue("branch_id", doctor.branch_id);
        }

    }, [branches, doctor.branch_id]);


    return (
        <Transition show={show} as={Fragment}>
            <Dialog as="div" className="relative z-10 max-w-2xl" initialFocus={cancelButtonRef}
                    onClose={() => onClose("edit")}>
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
                                                Edit Doctor
                                            </DialogTitle>
                                            <CloseIcon className="h-6 w-6 text-gray-500"
                                                       onClick={() => onClose("edit")}/>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b">
                                <h6 className="text-gray-600 font-medium">Step 1 of 3</h6>
                                <span
                                    className="text-gray-400 text-xs">Personal Information , Medical Credentials</span>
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
                                <div className={"mb-4"}>
                                    <h1 className="text-sm text-black font-bold mt-2 mb-4">Qualifications and
                                        Certifications</h1>
                                    <div
                                        className="grid grid-cols-1 lg:grid-cols-2 lg:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                                        <LabelSelectBox
                                            label="Medical Degrees"
                                            value={values.medical_degree_id}
                                            setValue={(option: {
                                                value: number;
                                            }) => setFieldValue("medical_degree_id", option.value)}
                                            touched={touched.medical_degree_id}
                                            errorText={errors.medical_degree_id}
                                            options={medicalDegrees}
                                        />

                                        <LabelSelectBox
                                            label="Medical Councils"
                                            value={values.medical_council_id}
                                            setValue={(option: {
                                                value: number;
                                            }) => setFieldValue("medical_council_id", option.value)}
                                            touched={touched.medical_council_id}
                                            errorText={errors.medical_council_id}
                                            options={medicalCouncils}
                                        />

                                        <LabelSelectBox
                                            label="Medical Colleges"
                                            value={values.medical_college_id}
                                            setValue={(option: {
                                                value: number;
                                            }) => setFieldValue("medical_college_id", option.value)}
                                            touched={touched.medical_college_id}
                                            errorText={errors.medical_college_id}
                                            options={medicalColleges}
                                        />
                                        <CustomFileUpload
                                            label={"Profile Picture"}
                                            value={values.doctor_image}
                                            setValue={(file) => setFieldValue("doctor_image", file)}
                                            errorText={errors.doctor_image}
                                        />
                                        <CustomFileUpload
                                            label={"Medical Degree"}
                                            value={values.medical_degree_file}
                                            setValue={(file) => setFieldValue("medical_degree_file", file)}
                                            errorText={errors.medical_degree_file}
                                        />
                                        <CustomFileUpload
                                            label={"Board Certifications"}
                                            value={values.board_cert_file}
                                            setValue={(file) => setFieldValue("board_cert_file", file)}
                                            errorText={errors.board_cert_file}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div
                                className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                                <button onClick={() => onClose("edit")}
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

export default EditModal;

