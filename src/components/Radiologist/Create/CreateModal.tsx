import React, {Fragment, useEffect, useRef, useState} from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
  Transition,
} from "@headlessui/react";
import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";
import InputWithLabel from "../../Common/InputWithLabel";

import * as Yup from "yup";
import {FormikValues, useFormik} from "formik";
import {InputEvent, RadiologistTypes} from "@/types";
import CustomFileUpload from "../../Common/CustomFileUpload";
import LabelSelectBox from "../../Common/LabelSelectBox";
import {api} from "@/api/api";
import {filterDigits, formatTitle, isNum} from "@/utils/utils";
import ShiftTimePicker from "../ShiftTimePicker";
import LabelContainer from "@/components/Common/LabelContainer";
import useAuth from "@/hooks/useAuth";

interface OwnProps {
  show: boolean;
  setShow: (value: boolean) => void;
  radiologist: RadiologistTypes | FormikValues;
  onSubmit: (params: RadiologistTypes | FormikValues) => unknown;
  onClose: (type: "create" | "edit" | "delete") => void;
}
type Props = OwnProps;

const validationSchema = Yup.object().shape({
  client_id: Yup.string().required().label("Organisation"),
  branch_id: Yup.string().required().label("Branch"),
  radiologist_name: Yup.string().required().label("Name"),
  radiologist_type: Yup.string().required().label("Radiologist Type"),
  radiologist_image: Yup.string().optional().nullable().label("Profile Image"),
  mobile: Yup.string().required().length(10).label("Mobile Number"),
  email: Yup.string().required().email().label("Email"),
  address: Yup.string().required().label("Address"),
  city: Yup.string().required().label("City"),
  gender: Yup.string().required().label("Gender"),
  state_id: Yup.number().required().label("State"),
  age: Yup.number().required().label("Age"),
  medical_degree_file: Yup.string()
    .optional()
    .nullable()
    .label("Medical Degree"),
  board_cert_file: Yup.string()
    .optional()
    .nullable()
    .label("Board certifications"),
  registration_no: Yup.string().required().label("Registration No"),
  shift_timings: Yup.string().label("Shift Timing").required(),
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
    label: "Other",
    value: "Other",
    color: "grey",
  },
];

const radiologist_options = [
  
  {
    label: "Diagnostics",
    value: "diagnostics",
    color: "pink",
  },
 
];

const CreateModal: React.FC<Props> = ({
  show,
  setShow,
  radiologist,
  onSubmit,
  onClose,
}: Props) => {
  const {user} = useAuth()
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [medicalColleges, setMedicalColleges] = useState<any[]>([]);
  const [medicalCouncils, setMedicalCouncils] = useState<any[]>([]);
  const [medicalDegrees, setMedicalDegrees] = useState<any[]>([]);
  const initialValues = {
    client_id: 0,
    branch_id: 0,
    radiologist_name: "",
    radiologist_image: "",
    mobile: "",
    email: "",
    gender: "",
    age: "",
    address: "",
    city: "",
    state_id: 0,
    medical_degree_file: "",
    board_cert_file: "",
    medical_council_id: 0,
    medical_college_id: 0,
    radiologist_type: "diagnostics",
    registration_no: "",
    shift_timings: "",
  };

  const {values, errors, handleSubmit, setFieldValue} = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    onSubmit: (params: RadiologistTypes | FormikValues) => {
      onSubmit(params);
    },
  });

  const fetchAllStates = async () => {
    const {status, data: apiData} = await api.get(api.endpoints.state.get, {});
    if (status === 200) {
      const {statusCode, data} = apiData;
      if (statusCode === 200) {
        const state_list = data.map(
          (item: {id: number; state_name: string}) => {
            return {
              value: item.id,
              label: formatTitle(item.state_name),
            };
          },
        );
        setStates(state_list);
      }
    }
  };
  const fetchAllMedicalCouncils = async () => {
    const {status, data: apiData} = await api.get(
      api.endpoints.medical_council.get,
      {},
    );
    if (status === 200) {
      const {statusCode, data} = apiData;
      if (statusCode === 200) {
        const council_list = data.map(
          (item: {id: number; medical_council: string}) => {
            return {
              value: item.id,
              label: formatTitle(item.medical_council),
            };
          },
        );
        setMedicalCouncils(council_list);
      }
    }
  };
  const fetchAllMedicalColleges = async () => {
    const {status, data: apiData} = await api.get(
      api.endpoints.medical_colleges.get,
      {},
    );
    if (status === 200) {
      const {statusCode, data} = apiData;
      if (statusCode === 200) {
        const college_list = data.map(
          (item: {id: number; medical_college: string}) => {
            return {
              value: item.id,
              label: formatTitle(item.medical_college),
            };
          },
        );
        setMedicalColleges(college_list);
      }
    }
  };

  const fetchAllMedicalDegrees = async () => {
    const {status, data: apiData} = await api.get(
      api.endpoints.medical_degree.get,
      {},
    );
    if (status === 200) {
      const {statusCode, data} = apiData;
      if (statusCode === 200) {
        const degree_list = data.map(
          (item: {id: number; medical_degree: string}) => {
            return {
              value: item.id,
              label: formatTitle(item.medical_degree),
            };
          },
        );
        setMedicalDegrees(degree_list);
      }
    }
  };

  const cancelButtonRef = useRef(null);
  const onChangeInputValue = (type: keyof RadiologistTypes, e: InputEvent) => {
    let value = e.target.value;
    if (type === "age" || type === "mobile") {
      value = filterDigits(value);
      if (value.length > 10) {
        value = value.slice(0, 10);
      }
    }
    void setFieldValue(type, value);
  };

  const fetchOrganisations = () => {
    // try {
    //   const {status: apiStatus, data: apiData} = await api.get(
    //     api.endpoints.organisation.get,
    //     {},
    //   );
    //   if (apiStatus === 200) {
    //     const {statusCode, data} = apiData;
    //     if (statusCode === 200) {
    //       const filtered = data.map(
    //         (item: {id: number; client_name: string; is_primary: number}) => {
    //           return {
    //             value: item.id,
    //             label: formatTitle(item.client_name),
    //             is_primary: item.is_primary,
    //           };
    //         },
    //       );
    //       setOrganisations(filtered);
    //     }
    //   }
    // } catch (e) {
    //   console.log(e);
    // }
    setOrganisations([{
      value: user.client_id,
      label: formatTitle(user.client_name),
      is_primary: true,
    }])
  };
  const fetchBranches =  () => {
    // try {
    //   setBranches([]);
    //   void setFieldValue("branch_id", null);
    //   const {status: apiStatus, data: apiData} = await api.get(
    //     api.endpoints.branch.by_client_id + "/" + clientId,
    //     {},
    //   );
    //   if (apiStatus === 200) {
    //     const {statusCode, data} = apiData;
    //     if (statusCode === 200) {
    //       const filtered = data.map(
    //         (item: {id: number; branch_name: string}) => {
    //           return {
    //             value: item.id,
    //             label: formatTitle(item.branch_name),
    //           };
    //         },
    //       );
    //       setBranches(filtered);
    //     }
    //   }
    // } catch (e) {
    //   setBranches([]);
    // }

    setBranches([{
      value: user.client_branch_id,
      label: formatTitle(user.branch_name)
    }])
  };

  const onSelectOption = (
    key: keyof RadiologistTypes,
    item: {label: string; value: number; color: string; is_primary: number},
  ) => {
    if (key === "client_id") {
      void setFieldValue(
        "radiologist_type",
        item.is_primary === 1 ? "smaro" : "diagnostics",
      );
    }
    void setFieldValue(key, item.value);
  };




  useEffect(() => {
    
    void setFieldValue("radiologist_name", radiologist.radiologist_name);
    void setFieldValue("radiologist_image", radiologist.radiologist_image);
    void setFieldValue("email", radiologist.email);
    void setFieldValue(
      "radiologist_type",
      radiologist.radiologist_type ?? values?.radiologist_type,
    );
    void setFieldValue("mobile", radiologist.mobile);
    void setFieldValue("gender", radiologist.gender);
    void setFieldValue("address", radiologist.address);
    void setFieldValue("age", radiologist.age);
    void setFieldValue("city", radiologist.city);
    void setFieldValue("state_id", radiologist.state_id);
    void setFieldValue("medical_degree_file", radiologist.medical_degree_file);
    void setFieldValue("board_cert_file", radiologist.board_cert_file);
    void setFieldValue("medical_degree_id", radiologist.medical_degree_id);
    void setFieldValue("medical_college_id", radiologist.medical_college_id);
    void setFieldValue("medical_council_id", radiologist.medical_council_id);

    void setFieldValue("registration_no", radiologist.registration_no);
    void setFieldValue("shift_timings", radiologist.shift_timings);
  }, [radiologist]);

 

  useEffect(() => {
    void setFieldValue("radiologist_type", "diagnostics")
    void (async () => {
      fetchOrganisations();
      await fetchAllStates();
      await fetchAllMedicalColleges();
      await fetchAllMedicalCouncils();
      await fetchAllMedicalDegrees();
      
    })();
  }, []);

  useEffect(() => {
    if (isNum(values.client_id)) {
      void (() => {
        setBranches([]);
        void setFieldValue("branch_id", user.client_branch_id)
        fetchBranches();
      })();
    }
  }, [values.client_id]);

  // useEffect(() => {
  //   if (isArray(branches) && isNum(values.branch_id)) {
  //     void setFieldValue("branch_id", values.branch_id);
  //   }
  // }, [branches, values.branch_id]);

  useEffect(() => {
    void setFieldValue("client_id", user.client_id)
    
  },[])

  return (
    <Transition show={show} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-10 max-w-2xl"
        initialFocus={cancelButtonRef}
        onClose={setShow}>
        <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center sm:items-center sm:p-0">
            <DialogPanel
              style={{width: "850px"}}
              className="relative transform rounded-lg bg-white text-left shadow-xl  transition-all sm:my-8 w-[calc(100%-62px)]">
              <div className="bg-white px-4 p-1 sm:p-4 sm:pb-2 border-b-2">
                <div className="sm:flex sm:items-start">
                  <div className=" text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                    <div className="flex justify-between w-full">
                      <DialogTitle
                        as="h3"
                        className="text-base font-semibold leading-6 text-gray-900">
                        Add New Radiologist
                      </DialogTitle>
                      <CloseIcon
                        className="h-6 w-6 text-gray-500"
                        onClick={() => onClose("create")}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-white px-4 p-1 sm:p-4 sm:pb-2 border-b">
                <h6 className="text-gray-600 font-medium">Step 1 of 3</h6>
                <span className="text-gray-400 text-xs">
                  Personal Information , Qualifications and Certifications
                </span>
              </div>
              <div className="px-4 p-1">
                <div>
                  <h1 className="text-sm text-black font-bold mt-2 mb-4">
                    Branch Information
                  </h1>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-y-4 gap-x-4">
                    <LabelSelectBox
                      label={"Organisation"}
                      value={values.client_id}
                      setValue={option => onSelectOption("client_id", option)}
                      options={organisations}
                      errorText={errors?.client_id}
                    />
                    <LabelSelectBox
                      label={"Branch"}
                      value={values.branch_id}
                      setValue={option => onSelectOption("branch_id", option)}
                      options={branches}
                      errorText={errors?.branch_id}
                    />

                    <LabelSelectBox
                      label={"Radiologist Type"}
                      value={values.radiologist_type}
                      setValue={option =>
                        onSelectOption("radiologist_type", option)
                      }
                      options={radiologist_options}
                      errorText={errors?.radiologist_type}
                    />
                  </div>
                  <h1 className="text-sm text-black font-bold mt-2 mb-4">
                    Personal Information
                  </h1>
                  <div className="flex flex-col gap-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-y-4 gap-x-4">
                      <InputWithLabel
                        label="Name"
                        onChange={(e: InputEvent) =>
                          onChangeInputValue("radiologist_name", e)
                        }
                        value={values.radiologist_name}
                        errorText={errors.radiologist_name}
                      />
                      <InputWithLabel
                        label="Phone Number"
                        onChange={(e: InputEvent) =>
                          onChangeInputValue("mobile", e)
                        }
                        value={values.mobile}
                        errorText={errors.mobile}
                      />
                      <InputWithLabel
                        label="Email"
                        value={values.email}
                        onChange={(e: InputEvent) =>
                          onChangeInputValue("email", e)
                        }
                        errorText={errors.email}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-y-4 gap-x-4">
                      <LabelSelectBox
                        label="Gender"
                        value={values.gender}
                        setValue={option =>
                          setFieldValue("gender", option.value)
                        }
                        options={gender_options}
                        errorText={errors.gender}
                      />
                      <InputWithLabel
                        label="Age"
                        value={values.age > 0 ? values.age : ""}
                        onChange={(e: InputEvent) =>
                          onChangeInputValue("age", e)
                        }
                        errorText={errors.age}
                      />
                      <InputWithLabel
                        label="Registration No"
                        value={values.registration_no}
                        onChange={(e: InputEvent) =>
                          onChangeInputValue("registration_no", e)
                        }
                        errorText={errors.registration_no}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-y-4 gap-x-4">
                      <InputWithLabel
                        label="address"
                        onChange={(e: InputEvent) =>
                          onChangeInputValue("address", e)
                        }
                        value={values.address}
                        errorText={errors.address}
                      />
                      <InputWithLabel
                        label="City"
                        onChange={(e: InputEvent) =>
                          onChangeInputValue("city", e)
                        }
                        value={values.city}
                        errorText={errors.city}
                      />
                      <LabelSelectBox
                        label="State"
                        value={values.state_id}
                        setValue={(option: {value: number}) =>
                          setFieldValue("state_id", option.value)
                        }
                        errorText={errors.state_id}
                        options={states}
                      />
                      <div className="lg:col-span-3">
                        <LabelContainer label="Availability Hours of Shift preferences">
                          <ShiftTimePicker
                            value={values.shift_timings}
                            onChange={val =>
                              setFieldValue("shift_timings", val)
                            }
                            errorText = {"Availability is a required field"}
                          />
                        </LabelContainer>
                      </div>
                    </div>
                  </div>
                </div>
                <div className={"mb-4"}>
                  <h1 className="text-sm text-black font-bold mt-2 mb-4">
                    Profile Image , Qualifications and Certifications
                  </h1>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3 gap-y-4 gap-x-4">
                    <LabelSelectBox
                      label="Medical Degree"
                      value={values.medical_degree_id}
                      setValue={(option: {value: number}) =>
                        setFieldValue("medical_degree_id", option.value)
                      }
                      errorText={errors.medical_degree_id}
                      options={medicalDegrees}
                    />
                    <LabelSelectBox
                      label="Medical Council"
                      value={values.medical_council_id}
                      setValue={(option: {value: number}) =>
                        setFieldValue("medical_council_id", option.value)
                      }
                      errorText={errors.medical_council_id}
                      options={medicalCouncils}
                    />
                    <LabelSelectBox
                      label="Medical College"
                      value={values.medical_college_id}
                      setValue={(option: {value: number}) =>
                        setFieldValue("medical_college_id", option.value)
                      }
                      errorText={errors.medical_college_id}
                      options={medicalColleges}
                    />

                    <div>
                      <CustomFileUpload
                        label={"Profile Picture"}
                        value={values.radiologist_image}
                        setValue={file =>
                          setFieldValue("radiologist_image", file)
                        }
                        errorText={errors.radiologist_image}
                      />
                    </div>
                    <div>
                      <CustomFileUpload
                        label={"Medical Degree"}
                        value={values.medical_degree_file}
                        setValue={file =>
                          setFieldValue("medical_degree_file", file)
                        }
                        errorText={errors.medical_degree_file}
                      />
                    </div>

                    <div>
                      <CustomFileUpload
                        label={"Board Certifications"}
                        value={values.board_cert_file}
                        setValue={file =>
                          setFieldValue("board_cert_file", file)
                        }
                        errorText={errors.board_cert_file}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                <button
                  onClick={() => {
                    onClose("create");
                  }}
                  className="bg-[#6C757D] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                  Back
                </button>
                <button
                  onClick={() => handleSubmit()}
                  className="bg-[#0D6EFD] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                  Next
                </button>
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};
export default CreateModal;
