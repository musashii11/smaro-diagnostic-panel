import React, {Fragment, useEffect, useRef, useState} from "react";
import * as Yup from "yup";
import {FormikValues, useFormik} from "formik";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
  Transition,
} from "@headlessui/react";

import {filterDigits, formatDate, formatTitle, isNum} from "@/utils/utils";
import closeIcon from "@/assets/svg/x-mark.svg";
import {InputEvent, PatientTypes} from "@/types";

import LabelWithInput from "@/components/Common/LabelWithInput";
import LabelSelectBox from "@/components/Common/LabelSelectBox";
import LabelDatePicker from "@/components/Common/LabelDatePicker";
import {convertDbDateFormat} from "@/utils/date-time";
import {api} from "@/api/api";
import useAuth from "@/hooks/useAuth";

interface OwnProps {
  show: boolean;
  patient: PatientTypes;
  onClose: (action: "create" | "edit" | "view" | "delete") => void;
  onSubmit: (params: PatientTypes | FormikValues) => void;
}

type Props = OwnProps;

const validationSchema = Yup.object().shape({
  client_id: Yup.string().required().label("Organisation"),
  branch_id: Yup.string().required().label("Branch"),
  patient_name: Yup.string().required().label("Name"),
  PatientID: Yup.string().optional().nullable().label("Patient Id"),
  patient_mobile: Yup.string().length(10).optional().nullable().label("Mobile"),
  patient_email: Yup.string().email().optional().nullable().label("Email"),
  dob: Yup.string().required().label("Date Of Birth"),
  age: Yup.string().required().label("Age"),
  gender: Yup.string().required().label("Gender"),
  address: Yup.string().optional().label("Address"),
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
];

const EditModal: React.FC<Props> = ({show, patient, onSubmit, onClose}) => {
  const {user} = useAuth();
  const [organisations, setOrganisations] = useState([]);
  const [branches, setBranches] = useState([]);

  const cancelButtonRef = useRef(null);
  const {values, errors, touched, handleSubmit, setFieldValue} = useFormik({
    validationSchema: validationSchema,
    initialValues: {
      patient_name: "",
      PatientID: "",
      patient_mobile: "",
      patient_email: "",
      dob: new Date(),
      age: "",
      gender: "",
      address: "",
      client_id: 0,
      branch_id: 0,
    },
    onSubmit: (params: PatientTypes | FormikValues) => {
      onSubmit({
        ...params,
        dob: convertDbDateFormat(params.dob),
      });
    },
  });
  const onChangeInputValue = (type: keyof PatientTypes, e: InputEvent) => {
    let value = e.target.value;
    if (type === "patient_mobile") {
      value = filterDigits(value);
      if (value.length > 10) {
        value = value.slice(0, 10);
      }
    }
    void setFieldValue(type, value);
  };

  const fetchOrganisations = async () => {
    try {
      const {status: apiStatus, data: apiData} = await api.get(
        api.endpoints.organisation.get,
        {},
      );
      if (apiStatus === 200) {
        const {statusCode, data} = apiData;
        if (statusCode === 200) {
          const filtered = data.map(
            (item: {id: number; client_name: string}) => {
              return {
                value: item.id,
                label: formatTitle(item.client_name),
              };
            },
          );
          setOrganisations(filtered);
        }
      }
    } catch (e) {
      console.log(e);
    }
  };
  const fetchBranches = async (clientId: number) => {
    try {
      const {status: apiStatus, data: apiData} = await api.get(
        api.endpoints.branch.by_client_id + "/" + clientId,
        {},
      );
      if (apiStatus === 200) {
        const {statusCode, data} = apiData;
        if (statusCode === 200) {
          const filtered = data.map(
            (item: {id: number; branch_name: string}) => {
              return {
                value: item.id,
                label: formatTitle(item.branch_name),
              };
            },
          );
          setBranches(filtered);
        }
      }
    } catch (e) {
      setBranches([]);
    }
  };

  const onSelectOption = (
    key: keyof PatientTypes,
    item: {label: string; value: number; color: string},
  ) => {
    void setFieldValue(key, item.value);
  };
  const onSelectOrganisation = (
    key: keyof PatientTypes,
    item: {label: string; value: number; color: string},
  ) => {
    void setFieldValue(key, item.value);
    setBranches([]);
    // void setFieldValue("branch_id",null);
  };

  useEffect(() => {
    void (async () => {
      await fetchOrganisations();
    })();
  }, []);

  useEffect(() => {
    if (isNum(values.client_id)) {
      void (async () => {
        setBranches([]);
        // void setFieldValue("branch_id",null);
        await fetchBranches(values.client_id);
      })();
    }
  }, [values.client_id]);

  useEffect(() => {
    if (patient) {
      void setFieldValue("id", patient.id);
      void setFieldValue("client_id", patient.client_id);
      void setFieldValue("branch_id", patient.branch_id);
      void setFieldValue("patient_name", patient.patient_name ?? "");
      void setFieldValue("PatientID", patient.PatientID);
      void setFieldValue("patient_mobile", patient.patient_mobile ?? "");
      void setFieldValue("patient_email", patient.patient_email ?? "");
      void setFieldValue("dob", formatDate(patient.dob) ?? "");
      void setFieldValue("age", patient.age ?? "");
      void setFieldValue("gender", patient.gender ?? "");
      void setFieldValue("address", patient.address ?? "");
    }
  }, [patient]);

  useEffect(() => {
    if (organisations.length > 0 && isNum(user.client_id)) {
      void setFieldValue("client_id", user.client_id);
    }
  }, [organisations, user]);

  useEffect(() => {
    if (branches.length > 0 && isNum(patient.branch_id)) {
      void setFieldValue("branch_id", patient.branch_id);
    }
  }, [branches, patient]);

  return (
    <Transition show={show} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-10 max-w-2xl"
        initialFocus={cancelButtonRef}
        onClose={() => onClose("edit")}>
        <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        <div className="fixed inset-0 z-10  overflow-y-auto">
          <div className="flex min-h-full items-end justify-center p-4 text-center lg:items-center lg:p-0">
            <DialogPanel
              transition
              style={{width: "800px"}}
              className="relative flex flex-col justify-between transform rounded-lg bg-white text-left shadow-xl  transition-all lg:my-8 w-[calc(100%-62px)]">
              <div className="h-[10%] bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b-2">
                <div className="lg:flex lg:items-start">
                  <div className="text-center lg:ml-4 lg:mt-0 lg:text-left w-full">
                    <div className="flex justify-between w-full">
                      <DialogTitle
                        as="h3"
                        className="text-base font-semibold leading-6 text-gray-900">
                        Edit Patient
                      </DialogTitle>
                      <img
                        className="text-blue-500 w-5"
                        src={closeIcon}
                        onClick={() => onClose("edit")}
                        alt=""
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col w-full h-[80%] gap-y-1 p-5">
                <div className="grid grid-cols-1 justify-between p-1 lg:grid-cols-2 xl:grid-cols-2 gap-y-2 gap-x-3">
                  <LabelSelectBox
                    label={"Organisation"}
                    value={values.client_id}
                    setValue={option =>
                      onSelectOrganisation("client_id", option)
                    }
                    options={organisations}
                    errorText={errors?.client_id}
                    touched={touched.client_id}
                    disabled={true}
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
                <div className="grid grid-cols-1 justify-between p-1 lg:grid-cols-2 lg:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-2 gap-x-3">
                  <LabelWithInput
                    label="Patient Id"
                    onChange={(e: InputEvent) =>
                      onChangeInputValue("PatientID", e)
                    }
                    value={values.PatientID}
                    touched={touched.PatientID}
                    errorText={errors?.PatientID}
                  />
                  <LabelWithInput
                    label="Name"
                    onChange={(e: InputEvent) =>
                      onChangeInputValue("patient_name", e)
                    }
                    value={values.patient_name}
                    touched={touched.patient_name}
                    errorText={errors?.patient_name}
                  />
                </div>
                <div className="grid grid-cols-1 justify-between p-1 lg:grid-cols-2 lg:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-2 gap-x-3">
                  <LabelWithInput
                    label="Mobile No"
                    type="number"
                    onChange={(e: InputEvent) =>
                      onChangeInputValue("patient_mobile", e)
                    }
                    value={String(values.patient_mobile)}
                    touched={touched.patient_mobile}
                    errorText={errors?.patient_mobile}
                  />
                  <LabelWithInput
                    label="Email"
                    onChange={(e: InputEvent) =>
                      onChangeInputValue("patient_email", e)
                    }
                    value={String(values.patient_email)}
                    touched={touched.patient_email}
                    errorText={errors?.patient_email}
                  />
                </div>
                <div className="grid grid-cols-1 justify-between p-1 lg:grid-cols-2 lg:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-2 gap-x-3">
                  <LabelSelectBox
                    label="Gender"
                    value={values.gender}
                    setValue={option => setFieldValue("gender", option.value)}
                    options={gender_options}
                    touched={touched.gender}
                    errorText={errors.gender}
                  />

                  <LabelDatePicker
                    label="DOB"
                    value={{startDate: values.dob, endDate: values.dob}}
                    touched={touched.dob}
                    errorText={errors?.dob}
                    setValue={val => setFieldValue("dob", val)}
                    popoverDirection="up"
                  />
                  <LabelWithInput
                    label="Age"
                    value={Number(values.age) > 0 ? values.age : ""}
                    onChange={(e: InputEvent) => onChangeInputValue("age", e)}
                    touched={touched.age}
                    errorText={errors.age}
                  />

                  <LabelWithInput
                    label="Address"
                    onChange={(e: InputEvent) =>
                      onChangeInputValue("address", e)
                    }
                    value={values.address}
                    touched={touched.address}
                    errorText={errors?.address}
                  />
                </div>
              </div>

              <div className="h-[10%] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center p-4">
                <button
                  onClick={() => onClose("edit")}
                  className="bg-[#6C757D] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                  Cancel
                </button>
                <button
                  onClick={() => handleSubmit()}
                  className="bg-[#0D6EFD] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                  Update
                </button>
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default EditModal;
