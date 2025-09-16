import React, { useEffect, useState } from "react";
import * as Yup from "yup";
import useAuth from "@/hooks/useAuth";
import { humanTimeDiff } from "@/utils/utils";
import Spinner from "@/components/Common/Spinner";
import { FormikValues, useFormik } from "formik";
import { notify } from "@/utils/notify";
import { api } from "@/api/api";
import LabelWithInput from "@/components/Common/LabelWithInput";
import { InputEvent } from "@/types";

const validationSchema = Yup.object().shape({
    id: Yup.number().required().label("Id"),
    updated_by: Yup.number().required().label("Current User"),
    name: Yup.string().required().label("Name"),
    email: Yup.string().required().email().label("Email"),
    mobile: Yup.string().required().length(10).label("Mobile"),
});

const EditProfile: React.FC = () => {
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const { values, errors, touched, setFieldValue, handleSubmit } = useFormik({
        initialValues: {
            id: 0,
            name: "",
            email: "",
            mobile: "",
            updated_by: 0,
            organisation: "",
        },
        onSubmit: async (params: FormikValues) => {
            await onFormSubmit(params);
        },
        validationSchema: validationSchema,
    });
    console.log(user);
    const onChangeInputValue = (key: string, e: InputEvent) => {
        void setFieldValue(key, e.target.value);
    };

    const onFormSubmit = async (params: FormikValues) => {
        try {
            setIsLoading(true);
            const headers = {
                "Content-Type": "application/json",
            };
            params = {
                ...params,
                old_password: params.password,
                id: user?.id,
            };

            const {
                status: apiStatus,
                data: apiData,
            } = await api.post(api.endpoints.profile.update_profile, JSON.stringify(params), headers);
            if (apiStatus === 200) {
                setIsLoading(false);
                const { statusCode, error, message } = apiData;
                if (statusCode === 200) {
                    notify(message);
                } else {
                    notify(error);
                }
            }
        } catch (e) {
            setIsLoading(false);
            notify("Something went wrong, please try in sometime");
        }
    };

    useEffect(() => {
        if (user) {
            void setFieldValue("id", user?.id);
            void setFieldValue("name", user?.name);
            void setFieldValue("email", user?.email);
            void setFieldValue("mobile", user?.mobile);
            void setFieldValue("updated_by", user?.id);
            void setFieldValue("organisation", user?.client_name);
        }
    }, [setFieldValue, user]);

    return (
        <div className="w-full p-4 lg:pr-16">
            <div className="flex flex-col lg:flex-row justify-between w-full">
                <h1 className="text-xl lg:text-2xl font-bold text-black">Edit Profile</h1>
                <h4 className="text-sm lg:text-base font-bold text-[#CACED8]">
                    Active Since {humanTimeDiff(user?.inserted_time)} Days
                </h4>
            </div>
            <div className="mt-6 lg:mt-10 w-full flex flex-col lg:flex-row gap-x-4 lg:gap-x-16">
                <div className="w-full">
                    <h4 className="text-sm lg:text-base font-bold text-[#CACED8] mb-4 lg:mb-6">Personal</h4>
                    <LabelWithInput
                        label={"Name"}
                        value={values.name}
                        onChange={(e: InputEvent) => onChangeInputValue("name", e)}
                        touched={touched.name}
                        errorText={errors.name}
                    />
                    <LabelWithInput
                        label={"Email"}
                        value={values.email}
                        onChange={(e: InputEvent) => onChangeInputValue("email", e)}
                        touched={touched.email}
                        errorText={errors.email}
                    />
                    <LabelWithInput
                        label={"Mobile"}
                        value={values.mobile}
                        onChange={(e: InputEvent) => onChangeInputValue("mobile", e)}
                        touched={touched.mobile}
                        errorText={errors.mobile}
                    />
                    <div className="flex flex-col mt-4">
                        <h4 className="text-sm capitalize text-black mb-2">Organisation</h4>
                        <div>
                            <input
                                className="w-full text-sm lg:text-base text-black px-2 py-[5px] bg-white border border-[#DEE2E6] outline-none rounded-[6px]"
                                value={values.organisation}
                                readOnly
                            />
                        </div>
                    </div>
                </div>
            </div>
            <div className="mt-6 lg:mt-10">
                <button
                    onClick={() => handleSubmit()}
                    type="button"
                    className="w-full lg:w-[350px] text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 focus:outline-none dark:focus:ring-blue-800"
                >
                    {isLoading ? <Spinner /> : "Save"}
                </button>
            </div>
        </div>
    );
};

export default EditProfile;
