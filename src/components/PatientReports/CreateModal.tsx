import React, {Fragment, useEffect, useRef, useState} from "react";

import * as Yup from "yup";
import {useFormik} from "formik";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
  Transition,
} from "@headlessui/react";
import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";

import {api} from "@/api/api";
import {InputEvent, PatientTypes, ReportAnalysisTypes} from "@/types";

import LabelSelectBox from "@/components/Common/LabelSelectBox";
import DcmFileDropZone from "@/components/Common/DcmFileDropZone";
import CustomFileUpload from "@/components/Common/CustomFileUpload";
import LabelWithInput from "@/components/Common/LabelWithInput";
import {isNum, isStr} from "@/utils/utils";
import useAuth from "@/hooks/useAuth";
import TextEditor from "@/components/Common/TextEditor";
import {initialAnalysisValues} from "@/types/ReportAnalysisTypes";
import ImageDcmDropZone from "@/components/Common/ImageDcmDropZone";

import {FaRegCheckSquare, FaRegSquare} from "react-icons/fa";

interface DataLabelProps {
  label: string;
  value: string | number;
  style?: React.CSSProperties;
}

const DataLabel: React.FC<DataLabelProps> = ({label, value, style}) => {
  return (
    <div>
      <h3 style={style} className="text-sm text-black">
        {label}
      </h3>
      <div>
        <div className="text-sm text-gray-800 font-bold">{value}</div>
      </div>
    </div>
  );
};

interface OwnProps {
  show: boolean;
  setShow: (value: boolean) => void;
  patient: PatientTypes;
  onSubmit: (params: ReportAnalysisTypes) => void;
  setIsLoading?: (value: boolean) => void;
}

type Props = OwnProps;

const validationSchema = Yup.object().shape({
  id: Yup.string().required().label("Id"),
  report_analysis_id: Yup.string().required().label("Report Analysis Id"),
  patient_id: Yup.string().required().label("Patient"),
  techniques: Yup.string().label("Techniques"),
  clinical_history: Yup.string().required().label("Clinical History"),
  clinical_history_file: Yup.string()
    .optional()
    .nullable()
    .label("Clinical History File"),
  patient_study_id: Yup.string().required().label("DCM File Study Id"),
  patient_study_instance_id: Yup.string()
    .required()
    .label("DCM File Study Instance Id"),
  modality_id: Yup.string().required().label("Modality"),
  test_type_id: Yup.string().required().label("Test Type"),
  client_id: Yup.string().required().label("Client"),
  branch_id: Yup.string().required().label("Branch"),
  priority_type: Yup.string().required().label("Priority"),
  results_type: Yup.string().optional().nullable().label("Result"),
});

const priority_options = [
  {label: "Select Priority", value: "", color: "black"},
  {label: "Emergency", value: "Emergency", color: "black"},
  {label: "Normal", value: "Normal", color: "black"},
];

const CreateModal: React.FC<Props> = ({
  patient,
  show,
  setShow,
  onSubmit,
  setIsLoading,
}) => {
  const {user} = useAuth();
  const [modalities, setModalities] = useState<any[]>([]);
  const [testTypes, setTestTypes] = useState<any[]>([]);
  const [fileUploadOption, setFileUploadOption] = useState<"dcm" | "jpg">(
    "jpg",
  );

  const handleOptionChange = (value: "dcm" | "jpg") => {
    setFileUploadOption(value);
  };

  const {values, errors, touched, setFieldValue, handleSubmit} = useFormik({
    validationSchema: validationSchema,
    initialValues: initialAnalysisValues,
    onSubmit: (params: ReportAnalysisTypes) => {
      onSubmit(params);
    },
  });

  const cancelButtonRef = useRef(null);

  const onStudyUploaded = (studyDetails: {
    ParentStudy: number;
    StudyInstanceUID: number;
  }) => {
    void setFieldValue("patient_study_id", studyDetails.ParentStudy);
    void setFieldValue(
      "patient_study_instance_id",
      studyDetails.StudyInstanceUID,
    );
  };

  const onChangeValue = (key: keyof ReportAnalysisTypes, value: string) => {
    void setFieldValue(key, value);
  };

  const fetchModalities = async (branchId: number) => {
    const {status: apiStatus, data: apiData} = await api.get(
      api.endpoints.modality.get_available_modality + "/" + branchId,
      {},
    );
    if (apiStatus === 200) {
      const {statusCode, data} = apiData;
      if (statusCode === 200) {
        const list = data.map((item: {id: number; modality: string}) => {
          return {
            value: item.id,
            label: item.modality,
            color: "black",
          };
        });
        setModalities([
          ...[{label: "Select Modality", value: "", color: "black"}],
          ...list,
        ]);
      }
    }
  };
  const fetchTestTypes = async (modalityId: number) => {
    setTestTypes([]);
    const {status, data: apiData} = await api.get(
      api.endpoints.test_type.get_by_modality + "/" + modalityId,
      {},
    );
    if (status === 200) {
      const {statusCode, data} = apiData;
      if (statusCode === 200) {
        const list = data.map((item: {id: number; test_type: string}) => {
          return {
            value: item.id,
            label: item.test_type,
            color: "black",
          };
        });
        setTestTypes([...[{label: "Select Test Type", value: ""}], ...list]);
      }
    } else {
      setTestTypes([]);
    }
  };

  const onChangeOption = (
    key: keyof ReportAnalysisTypes,
    option: {value: any},
  ) => {
    void setFieldValue(key, option.value);
  };

  useEffect(() => {
    if (patient.id) {
      void (async () => {
        void setFieldValue("patient_id", patient.id);
        void setFieldValue("PatientID", patient.PatientID);
        void setFieldValue("patient_name", patient.patient_name);
        void setFieldValue("age", patient.age);
        void setFieldValue("gender", patient.gender);
      })();
    }
  }, [patient]);

  useEffect(() => {
    if (user.client_id) {
      void setFieldValue("client_id", user.client_id);
    }
    if (user.client_branch_id) {
      void setFieldValue("branch_id", user.client_branch_id);
      void (async () => {
        await fetchModalities(user.client_branch_id);
      })();
    }
  }, [user]);

  useEffect(() => {
    if (isNum(values.modality_id)) {
      void (async () => {
        void setFieldValue("test_type_id", "");
        await fetchTestTypes(values.modality_id);
      })();
    }
  }, [values.modality_id]);

  useEffect(() => {
    if (isNum(values.modality_id) && isNum(values.test_type_id)) {
      const modality = modalities.find(
        item => item.value === values.modality_id,
      );
      const testType = testTypes.find(
        item => item.value === values.test_type_id,
      );
      void setFieldValue("report_title", modality.label + " " + testType.label);
    }
  }, [values]);

  const onClose = () => {};

  return (
    <Fragment>
      <Transition show={show} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-10 max-w-2xl"
          initialFocus={cancelButtonRef}
          onClose={onClose}>
          <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />

          <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
            <div className="flex min-h-full items-end justify-center p-4 text-center lg:items-center lg:p-0">
              <DialogPanel
                style={{width: "1200px"}}
                className="relative transform rounded-lg bg-white text-left shadow-xl  transition-all lg:my-8 w-[calc(100%-62px)] max-w-2xl">
                <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b-2">
                  <div className="lg:flex lg:items-start">
                    <div className="text-center lg:mt-0 lg:text-left w-full">
                      <div className="flex justify-between w-full">
                        <DialogTitle
                          as="h3"
                          className="text-base font-semibold leading-6 text-gray-900">
                          Add Patient Report
                        </DialogTitle>
                        <CloseIcon
                          className="h-6 w-6 text-gray-500"
                          onClick={() => setShow(false)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="px-4 p-1">
                  <div className="my-2">
                    <div className="items-center">
                      <h4 className="text-md font-bold text-black">
                        Patient Details
                      </h4>
                    </div>

                    <div className="p-2 lg:w-[50%] flex justify-between my-2 gap-1">
                      <DataLabel label="Name" value={patient?.patient_name} />
                      <DataLabel label="Age" value={patient?.age} />
                      <DataLabel label="Gender" value={patient?.gender} />
                    </div>
                    <div className="mb-3">
                      <div className="items-center">
                        <h4 className="text-md font-bold text-black">
                          Test Details
                        </h4>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-3 gap-x-5 gap-y-5">
                      <LabelSelectBox
                        label="Modality"
                        value={values.modality_id}
                        setValue={option =>
                          onChangeOption("modality_id", option)
                        }
                        options={modalities}
                        touched={touched.modality_id}
                        errorText={errors.modality_id}
                      />
                      <LabelSelectBox
                        label="Test Type"
                        value={values.test_type_id}
                        setValue={option =>
                          onChangeOption("test_type_id", option)
                        }
                        options={testTypes}
                        touched={touched.test_type_id}
                        errorText={errors.test_type_id}
                      />

                      <LabelSelectBox
                        label="Priority"
                        value={values.priority_type}
                        setValue={option =>
                          onChangeOption("priority_type", option)
                        }
                        options={priority_options}
                        touched={touched.priority_type}
                        errorText={errors.priority_type}
                      />
                      <LabelWithInput
                        value={values.referral_doctor}
                        onChange={(e: InputEvent) =>
                          setFieldValue("referral_doctor", e.target.value)
                        }
                        label="Referral Doctor"
                        errorText={errors?.referral_doctor}
                        touched={touched.referral_doctor}
                      />
                    </div>
                  </div>

                  <div className="my-2">
                    <div className="mb-3">
                      <h4 className="text-md font-bold text-black">
                        Upload File
                      </h4>
                      <div className="flex items-center space-x-4 my-2">
                        <label
                          onClick={() => handleOptionChange("jpg")}
                          className="flex items-center">
                          {fileUploadOption === "jpg" ? (
                            <FaRegCheckSquare className="h-5 w-5 text-green-500" />
                          ) : (
                            <FaRegSquare className="h-5 w-5 text-gray-700" />
                          )}
                          <span className="ml-2 text-gray-700">JPGs</span>
                        </label>
                        <label
                          onClick={() => handleOptionChange("dcm")}
                          className="flex items-center">
                          {fileUploadOption === "dcm" ? (
                            <FaRegCheckSquare className="h-5 w-5 text-green-500" />
                          ) : (
                            <FaRegSquare className="h-5 w-5 text-gray-700" />
                          )}

                          <span className="ml-2 text-gray-700">DCM</span>
                        </label>
                      </div>
                    </div>
                    <div className="min-h-[6rem]">
                      {fileUploadOption === "dcm" ? (
                        <DcmFileDropZone
                          onStudyUploaded={onStudyUploaded}
                          setIsLoading={setIsLoading}
                        />
                      ) : (
                        <ImageDcmDropZone
                          onStudyUploaded={onStudyUploaded}
                          setIsLoading={setIsLoading}
                          values={values}
                        />
                      )}
                      {(!isStr(values.patient_study_id) ||
                        !isStr(values.patient_study_instance_id)) && (
                        <div className="w-full text-right">
                          <span className="text-xs text-red-600">
                            Please upload valid DCM,JPG File
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="my-2">
                    <div className="flex justify-between mb-3">
                      <div className="flex items-center gap-x-4">
                        <h4 className="text-md font-bold text-black">
                          Clinical History
                        </h4>
                      </div>
                    </div>
                    <div>
                      <TextEditor
                        value={String(values.clinical_history)}
                        onChange={value =>
                          onChangeValue("clinical_history", value)
                        }
                        placeholder="Write a note"
                      />
                      {isStr(errors.clinical_history) && (
                        <div className="w-full text-right">
                          <span className="text-xs text-red-600">
                            {String(errors.clinical_history)}
                          </span>
                        </div>
                      )}
                      <div className="my-2">
                        <CustomFileUpload
                          label="Preciscription"
                          value={String(values.clinical_history_file)}
                          setValue={file =>
                            onChangeValue("clinical_history_file", file)
                          }
                          errorText={errors.clinical_history_file}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="my-2">
                    <div className="flex justify-between mb-3">
                      <div className="flex items-center gap-x-4">
                        <h4 className="text-md font-bold text-black">
                          Technique
                        </h4>
                      </div>
                    </div>
                    <div className="overflow-y-scroll">
                      <TextEditor
                        value={values.techniques}
                        onChange={value => onChangeValue("techniques", value)}
                        placeholder="Write a note"
                      />
                    </div>
                    {isStr(errors.techniques) && (
                      <div className="w-full text-right">
                        <span className="text-xs text-red-600">
                          {String(errors.techniques)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                  <button
                    onClick={() => setShow(false)}
                    className="bg-[#6C757D] rounded-[4px] text-base font-semibold px-4 py-[10px] lg:px-4 lg:py-[8px] lg:text-sm">
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmit()}
                    className="bg-[#0D6EFD] rounded-[4px] text-base font-semibold px-4 py-[10px] lg:px-4 lg:py-[8px] lg:text-sm">
                    Send
                  </button>
                </div>
              </DialogPanel>
            </div>
          </div>
        </Dialog>
      </Transition>
    </Fragment>
  );
};

export default CreateModal;
