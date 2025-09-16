import React, {Fragment, useEffect, useRef, useState} from "react";

import * as Yup from "yup";
import {useFormik, FormikValues} from "formik";
import {
  Transition,
  Dialog,
  DialogBackdrop,
  DialogTitle,
  DialogPanel,
} from "@headlessui/react";
import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";
import {InputEvent, RadiologistCrudTypes} from "@/types";

import InputWithLabel from "../../Common/InputWithLabel";
import {api} from "@/api/api";
import LabelSelectBox from "../../Common/LabelSelectBox";
import {strcmp} from "@/utils/utils";
interface OwnProps {
  show: boolean;
  setShow: (value: boolean) => void;
  radiologist: RadiologistCrudTypes | FormikValues;
  goToPrevStep: (params: RadiologistCrudTypes | FormikValues) => unknown;
  onSubmit: (params: RadiologistCrudTypes | FormikValues) => unknown;
  onClose: (type: "create" | "edit" | "delete") => void;
}
type Props = OwnProps;
const validationSchema = Yup.object().shape({
  experience: Yup.number().required().label("Years of Experience"),
  speciality_id: Yup.string()
    .optional()
    .nullable()
    .label("Areas of Specialization"),
  hospital_id: Yup.string().optional().nullable().label("Hospital"),
  previous_workspace: Yup.string()
    .optional()
    .nullable()
    .label("Previous Workplaces or Institutions"),
  notable_Projects: Yup.string()
    .optional()
    .nullable()
    .label("Notable Projects or Cases"),
  areas_of_specialization: Yup.string()
    .optional()
    .nullable()
    .label("Areas of Specialization"),
  publication_experience: Yup.string()
    .optional()
    .nullable()
    .label("Research or Publication Experience"),
  specific_Img_modalities: Yup.string()
    .optional()
    .nullable()
    .label("Proficiency in Specific Imaging Modalities"),
  medical_license_details: Yup.string()
    .optional()
    .nullable()
    .label("State Medical License Details"),
  experience_pacs: Yup.string()
    .optional()
    .nullable()
    .label("Experience with PACS or (RIS)"),
  teleradiology_platforms: Yup.string()
    .optional()
    .nullable()
    .label("Comfort with Teleradiology Platforms/Software"),
  malpractice_insurance_info: Yup.string()
    .optional()
    .nullable()
    .label("Malpractice Insurance Information"),
  dicom_standards: Yup.string()
    .optional()
    .nullable()
    .label("Familiarity with DICOM Standards"),
});
const StepTwoModal: React.FC<Props> = ({
  radiologist,
  show,
  setShow,
  goToPrevStep,
  onSubmit,
  onClose,
}) => {
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [specialities, setSpecialities] = useState<any[]>([]);
  const cancelButtonRef = useRef(null);
  const initialValues = {
    speciality_id: 0,
    hospital_id: 0,
    experience: 0,
    previous_workspace: "",
    notable_Projects: "",
    areas_of_specialization: "",
    publication_experience: "",
    specific_Img_modalities: "",
    medical_license_details: "",
    experience_pacs: "",
    teleradiology_platforms: "",
    malpractice_insurance_info: "",
  };

  const {values, errors, handleSubmit, setFieldValue} = useFormik({
    validationSchema: validationSchema,
    initialValues: initialValues,
    onSubmit: (params: RadiologistCrudTypes | FormikValues) => {
      onSubmit(params);
    },
  });

  const onChangeInputValue = (
    type: keyof RadiologistCrudTypes,
    e: InputEvent,
  ) => {
    void setFieldValue(type, e.target.value);
  };

  const fetchAllHospitals = async () => {
    const {status, data: apiData} = await api.get(api.endpoints.branch.get, {});
    if (status === 200) {
      const {statusCode, data} = apiData;
      if (statusCode === 200) {
        const list = data
          .filter(
            (item: {client_type: string}) =>
              strcmp(item.client_type) === "hospital",
          )
          .map((item: {id: number; branch_name: string}) => {
            return {
              value: item.id,
              label: item.branch_name,
              color: "black",
            };
          });
        setHospitals([
          ...[{label: "Select Hospital", value: "", color: "black"}],
          ...list,
        ]);
      }
    }
  };

  const fetchSpecialities = async () => {
    const {status, data: apiData} = await api.get(
      api.endpoints.speciality.get,
      {},
    );
    if (status === 200) {
      const {statusCode, data} = apiData;
      if (statusCode === 200) {
        const state_list = data.map(
          (item: {id: number; speciality: string}) => {
            return {
              value: item.id,
              label: item.speciality,
              color: "black",
            };
          },
        );
        setSpecialities([
          ...[{label: "Select Speciality", value: "", color: "black"}],
          ...state_list,
        ]);
      }
    }
  };

  useEffect(() => {
    void (async () => {
      await fetchAllHospitals();
      await fetchSpecialities();
    })();
  }, []);

  useEffect(() => {
    if (radiologist) {
      void setFieldValue("speciality_id", radiologist.speciality_id);
      void setFieldValue("hospital_id", radiologist.hospital_id);
      void setFieldValue("experience", radiologist.experience);
      void setFieldValue("previous_workspace", radiologist.previous_workspace);
      void setFieldValue("notable_Projects", radiologist.notable_Projects);
      void setFieldValue(
        "areas_of_specialization",
        radiologist.areas_of_specialization,
      );
      void setFieldValue(
        "specific_Img_modalities",
        radiologist.specific_Img_modalities,
      );
      void setFieldValue(
        "publication_experience",
        radiologist.publication_experience,
      );
      void setFieldValue("dicom_standards", radiologist.dicom_standards);
      void setFieldValue("experience_pacs", radiologist.experience_pacs);
      void setFieldValue(
        "teleradiology_platforms",
        radiologist.teleradiology_platforms,
      );
      void setFieldValue("shift_timings", radiologist.shift_timings);
      void setFieldValue("willingness_oncal", radiologist.willingness_oncal);
      void setFieldValue(
        "pref_reporting_format",
        radiologist.pref_reporting_format,
      );
      void setFieldValue(
        "medical_license_details",
        radiologist.medical_license_details,
      );
      void setFieldValue(
        "malpractice_insurance_info",
        radiologist.malpractice_insurance_info,
      );
    }
  }, [radiologist]);

  return (
    <Transition show={show} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-10 max-w-2xl"
        initialFocus={cancelButtonRef}
        onClose={() => {
          setShow(false);
        }}>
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
                  a
                </div>
              </div>
              <div className="bg-white px-4 p-1 sm:p-4 sm:pb-2 border-b">
                <h6 className="text-gray-600 font-medium">Step 2 of 3</h6>
                <span className="text-gray-400 text-xs">
                  Work Experience, Skills and Specializations, License and
                  Compliance, Technical Proficiency.{" "}
                </span>
              </div>
              <div className="px-4 p-1">
                <div>
                  <h1 className="text-sm text-black font-bold mt-2 mb-4">
                    Work Experience
                  </h1>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                    <LabelSelectBox
                      label="Hospital"
                      value={values.hospital_id}
                      setValue={option =>
                        setFieldValue("hospital_id", option.value)
                      }
                      options={hospitals}
                      errorText={errors.hospital_id}
                    />
                    <InputWithLabel
                      type="number"
                      placeholder=""
                      label="Years of Experience"
                      onChange={(e: InputEvent) =>
                        onChangeInputValue("experience", e)
                      }
                      value={values.experience}
                      errorText={errors.experience}
                    />
                    <InputWithLabel
                      label="Previous Workplaces or Institutions"
                      onChange={(e: InputEvent) =>
                        onChangeInputValue("previous_workspace", e)
                      }
                      errorText={errors.previous_workspace}
                      value={values.previous_workspace}
                    />
                    <InputWithLabel
                      placeholder=""
                      label="Notable Projects or Cases"
                      onChange={(e: InputEvent) =>
                        onChangeInputValue("notable_Projects", e)
                      }
                      value={values.notable_Projects}
                      errorText={errors.notable_Projects}
                    />
                  </div>
                </div>
                <div>
                  <h1 className="text-sm text-black font-bold mt-2 mb-4">
                    Skills and Specializations
                  </h1>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                    <LabelSelectBox
                      label={"Speciality"}
                      value={values.speciality_id}
                      setValue={option =>
                        setFieldValue("speciality_id", option.value)
                      }
                      options={specialities}
                    />

                    <InputWithLabel
                      label="Areas of Specialization"
                      onChange={(e: InputEvent) =>
                        onChangeInputValue("areas_of_specialization", e)
                      }
                      errorText={errors.areas_of_specialization}
                      value={values.areas_of_specialization}
                    />
                    <InputWithLabel
                      label="Proficiency in Specific Imaging Modalities"
                      onChange={(e: InputEvent) =>
                        onChangeInputValue("specific_Img_modalities", e)
                      }
                      errorText={errors.specific_Img_modalities}
                      value={values.specific_Img_modalities}
                    />
                    <InputWithLabel
                      onChange={(e: InputEvent) =>
                        onChangeInputValue("publication_experience", e)
                      }
                      errorText={errors.publication_experience}
                      value={values.publication_experience}
                      label="Research or Publication Experience"
                    />
                  </div>
                </div>
                <div>
                  <h1 className="text-sm text-black font-bold mt-2 mb-4">
                    License and Compliance
                  </h1>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                    <InputWithLabel
                      label="State Medical License Details"
                      onChange={(e: InputEvent) =>
                        onChangeInputValue("medical_license_details", e)
                      }
                      value={values.medical_license_details}
                      errorText={errors.medical_license_details}
                    />
                    <InputWithLabel
                      label="Malpractice Insurance Information"
                      onChange={(e: InputEvent) =>
                        onChangeInputValue("malpractice_insurance_info", e)
                      }
                      value={values.malpractice_insurance_info}
                      errorText={errors.malpractice_insurance_info}
                    />
                  </div>
                </div>
                <div className={"mb-4"}>
                  <h1 className="text-black text-xl font-semibold mt-6 mb-4">
                    Technical Proficiency
                  </h1>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-y-4 gap-x-4">
                    <InputWithLabel
                      label="Familiarity with DICOM Standards"
                      onChange={(e: InputEvent) =>
                        onChangeInputValue("dicom_standards", e)
                      }
                      value={values.dicom_standards}
                      errorText={errors.dicom_standards}
                    />
                    <InputWithLabel
                      label="Experience with PACS or (RIS)"
                      onChange={(e: InputEvent) =>
                        onChangeInputValue("experience_pacs", e)
                      }
                      value={values.experience_pacs}
                      errorText={errors.experience_pacs}
                    />
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-1 md:grid-cols-1 lg:grid-cols-1 xl:grid-cols-1 gap-y-4 gap-x-4">
                    <InputWithLabel
                      label="Comfort with Teleradiology Platforms/Software"
                      onChange={(e: InputEvent) =>
                        onChangeInputValue("teleradiology_platforms", e)
                      }
                      errorText={errors.teleradiology_platforms}
                      value={values.teleradiology_platforms}
                    />
                  </div>
                </div>
              </div>
              <div className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                <button
                  onClick={() => goToPrevStep(values)}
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

export default StepTwoModal;
