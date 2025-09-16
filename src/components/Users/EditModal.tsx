import React, {Fragment, useEffect, useRef, useState} from "react"
import {Dialog, DialogBackdrop, DialogPanel, DialogTitle, Transition} from "@headlessui/react"
import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";
import * as Yup from "yup";
import {useFormik} from "formik";
import {InputEvent, UserTypes} from "@/types";

import LabelWithInput from "@/components/Common/LabelWithInput";
import {filterDigits} from "@/utils/utils";
import LabelSelectBox from "@/components/Common/LabelSelectBox";
import {api} from "@/api/api";

interface OwnProps {
    show: boolean;
    setShow: (value: boolean) => void;
    user: UserTypes;
    setUser: (params: UserTypes) => any;
    onSubmit: (id: number, params: UserTypes) => Promise<void>
}

type Props = OwnProps;

const validationSchema = Yup.object().shape({
    name: Yup.string().min(3).required().label("Name"),
    mobile: Yup.string().length(10).required().label("Contact No"),
    email: Yup.string().email().required().label("Email"),
    role_id: Yup.number().min(1).required("Please select valid role").label("Role"),
});

const EditModal: React.FC<Props> = ({show, setShow, user, onSubmit}) => {

    const [roles, setRoles] = useState<any[]>([]);
    const {values, touched, errors, setFieldValue, handleSubmit} = useFormik({
        validationSchema: validationSchema,
        initialValues: {
            name: "",
            email: "",
            mobile: "",
            module_access: "",
            profile_path: "",
            client_branch_id: 0,
            role_id: 0,
            id: 0,
            password: "",
            client_id: 0,
            estatus: 0,
            branch_type: "",
            inserted_by: "",
            inserted_time: new Date(),
            updated_by: "",
            updated_time: new Date()
        },
        onSubmit: async (params: UserTypes) => {
            await onSubmit(params.id, params);
        }
    })

    const cancelButtonRef = useRef(null)


    const onSetInputValue = (type: keyof UserTypes, e: InputEvent) => {
        let value = e.target.value
        if (type === "mobile") {
            value = filterDigits(value);
            if (value.length > 10) {
                value = value.slice(0, 10);
            }
        }
        void setFieldValue(type, value)
    }

    const fetchAllRoles = async () => {
        const {status, data: apiData} = await api.get(api.endpoints.roles.get, {});
        if (status === 200) {
            const {statusCode, data} = apiData;
            if (statusCode === 200) {
                const list = data.map((item: { id: number; role: string; }) => {
                    return {
                        value: item.id,
                        label: item.role,
                    }
                })
                setRoles(list);
            }
        }
    }

    useEffect(() => {
        void (async () => {
            await fetchAllRoles();
        })();
    }, []);

    useEffect(() => {
        if (user) {
            void setFieldValue("id", user.id);
            void setFieldValue("name", user.name);
            void setFieldValue("email", user.email);
            void setFieldValue("mobile", user.mobile);
            void setFieldValue("role_id", user.role_id);
        }

    }, [user]);

    return (
        <Transition show={show} as={Fragment}>
            <Dialog as="div" className="relative z-10 max-w-2xl" initialFocus={cancelButtonRef} onClose={setShow}>
                <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"/>

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center lg:items-center lg:p-0">
                        <DialogPanel
                            style={{width: "650px"}}
                            className="relative transform rounded-lg bg-white text-left shadow-xl  transition-all lg:my-8 w-[calc(100%-62px)]">
                            <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b-2">
                                <div className="lg:flex lg:items-start">
                                    <div className="text-center lg:mt-0 lg:text-left w-full">
                                        <div className="flex justify-between w-full">
                                            <DialogTitle as="h3"
                                                         className="text-base font-semibold leading-6 text-gray-900">
                                                Edit User
                                            </DialogTitle>
                                            <CloseIcon className="h-6 w-6 text-gray-500"
                                                       onClick={() => setShow(false)}/>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="px-4 p-1 flex flex-col">
                                <div
                                    className="grid grid-cols-1 justify-between p-1 py-2 lg:grid-cols-2 lg:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-2 gap-x-3">
                                    <LabelWithInput
                                        value={values.name}
                                        onChange={(e: InputEvent) => onSetInputValue("name", e)}
                                        label="Name"
                                        errorText={errors?.name}
                                        touched={touched.name}
                                    />

                                    <LabelWithInput
                                        value={values.email}
                                        onChange={(e: InputEvent) => onSetInputValue("email", e)}
                                        label="Email"
                                        errorText={errors?.email}
                                        touched={touched.email}
                                    />
                                    <LabelWithInput
                                        value={values.mobile}
                                        onChange={(e: InputEvent) => onSetInputValue("mobile", e)}
                                        label="Phone Number"
                                        errorText={errors?.mobile}
                                        touched={touched.mobile}
                                    />

                                    <LabelSelectBox
                                        label={"Role"}
                                        value={values.role_id}
                                        setValue={option => setFieldValue("role_id", option.value)}
                                        options={roles}
                                        errorText={errors.role_id}
                                        touched={touched.role_id}
                                    />
                                </div>
                            </div>
                            <div
                                className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                                <button onClick={() => setShow(false)}
                                        className="bg-[#6C757D] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Back
                                </button>
                                <button type="button" onClick={() => handleSubmit()}
                                        className="bg-[#0D6EFD] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                                    Submit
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
