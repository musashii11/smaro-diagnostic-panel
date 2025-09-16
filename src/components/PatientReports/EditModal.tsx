import React, {Fragment, useEffect, useState} from "react";

import * as Yup from "yup";
import {FormikValues, useFormik} from "formik";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
  Transition,
} from "@headlessui/react";
import {XMarkIcon as CloseIcon} from "@heroicons/react/16/solid";

import {api} from "@/api/api";
import {InputEvent, ReportAnalysisTypes} from "@/types";
import {isArray, isNum, isStr} from "@/utils/utils";

import LabelSelectBox from "@/components/Common/LabelSelectBox";
import DcmFileDropZone from "@/components/Common/DcmFileDropZone";
import CustomFileUpload from "@/components/Common/CustomFileUpload";
import useAuth from "@/hooks/useAuth";
import {initialAnalysisValues} from "@/types/ReportAnalysisTypes";
import TextEditor from "@/components/Common/TextEditor";
import {FaRegCheckSquare, FaRegSquare} from "react-icons/fa";
import ImageDcmDropZone from "@/components/Common/ImageDcmDropZone";
import LabelWithInput from "@/components/Common/LabelWithInput";

interface OwnProps {
  show: boolean;
  setShow: (value: boolean) => void;
  item: ReportAnalysisTypes;
  onSubmit: (params: ReportAnalysisTypes) => void;
  setIsLoading?: (value: boolean) => void;
}

type Props = OwnProps;

const validationSchema = Yup.object().shape({
  id: Yup.string().required().label("Id"),
  report_title: Yup.string().required().label("Report Title"),
  report_analysis_id: Yup.string().required().label("Report Analysis Id"),
  patient_id: Yup.string().required().label("Patient"),
  techniques: Yup.string().label("Techniques"),
  clinical_history: Yup.string().optional().label("Clinical History"),
  clinical_history_file: Yup.string()
    .optional()
    .nullable()
    .label("Clinical History File"),
  patient_study_id: Yup.string().required().label("DCM File"),
  patient_study_instance_id: Yup.string().required().label("DCM File"),
  modality_id: Yup.string().required().label("Modality"),
  test_type_id: Yup.string().required().label("Test Type"),
  client_id: Yup.string().required().label("Client"),
  priority_type: Yup.string().required().label("Priority"),
});

const priority_options = [
  {label: "Select Priority", value: "", color: "black"},
  {label: "Emergency", value: "Emergency", color: "black"},
  {label: "Normal", value: "Normal", color: "black"},
];

const result_status_options = [
  {label: "Select Result Status", value: "", color: "black"},
  {label: "Normal", value: "Normal", color: "black"},
  {label: "Clear", value: "Clear", color: "black"},
  {label: "Abnormal", value: "Abnormal", color: "black"},
];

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

const EditModal: React.FC<Props> = ({
  item,
  show,
  setShow,
  onSubmit : _onSubmit,
  setIsLoading,
}) => {
  const {user} = useAuth();
  const [modalities, setModalities] = useState<any[]>([]);
  const [testTypes, setTestTypes] = useState<any[]>([]);
  const [isModalShown, setIsModalShown] = useState(false);
  const [fileUploadOption, setFileUploadOption] = useState<"dcm" | "jpg">(
    "dcm",
  );
  const {values, errors, touched, setFieldValue, handleSubmit} = useFormik({
    validationSchema: validationSchema,
    initialValues: initialAnalysisValues,
    onSubmit: (params: ReportAnalysisTypes) => {
      _onSubmit(params);
    },
  });

  const handleFileTypeOptionChange = (value: "dcm" | "jpg") => {
    setFileUploadOption(value);
  };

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

  const fetchPatientReport = async (
    params: ReportAnalysisTypes | FormikValues,
  ) => {
    const {status: apiStatus, data: apiData} = await api.get(
      api.endpoints.report.get + "/" + params.id,
      {},
    );
    if (apiStatus === 200) {
      const {statusCode, data} = apiData;
      if (statusCode === 200) {
        if (isArray(data)) {
          const result = data[0];
          if (result === undefined || result === null) {
            return;
          }
          if (result?.id === undefined || result?.id === null) {
            return;
          }
          void setFieldValue("id", result.id);
          void setFieldValue("clinical_history", result.clinical_history);
          void setFieldValue("techniques", result.techniques);
          void setFieldValue("patient_id", result.patient_id);
          void setFieldValue("report_analysis_id", result.report_analysis_id);
          void setFieldValue("patient_id", result.patient_id);
          void setFieldValue("doctor_id", result.doctor_id);
          void setFieldValue("patient_name", result.patient_name);
          void setFieldValue("age", result.age);
          void setFieldValue("gender", result.gender);
          void setFieldValue("priority_type", result.priority_type);
          void setFieldValue("results_type", result.results_type);
          void setFieldValue("report_title", result.report_title);
          void setFieldValue(
            "clinical_history_file",
            result.clinical_history_file,
          );
          void setFieldValue("radiologist_id", result.radiologist_id);
          void setFieldValue("patient_study_id", result.patient_study_id);
          void setFieldValue(
            "patient_study_instance_id",
            result.patient_study_instance_id,
          );
          void setFieldValue("client_id", result.client_id);
          void setFieldValue("branch_id", result.client_branch_id);
          void setFieldValue("modality_id", result.modality_id);
          void setFieldValue("test_type_id", result.test_type_id);
        }
      }
    }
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
    } else {
      setModalities([]);
    }
  };

  const fetchTestTypes = async (modalityId: number) => {
    setTestTypes([]);
    const {status: apiStatus, data: apiData} = await api.get(
      api.endpoints.test_type.get_by_modality + "/" + modalityId,
      {},
    );
    if (apiStatus === 200) {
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

  const onCloseModal = () => {
    setShow(false);
    setIsModalShown(false);
  };

  useEffect(() => {
    if (user.client_id) {
      void setFieldValue("client_id", user.client_id);
    }
    if (user.client_branch_id) {
      void setFieldValue("branch_id", user.client_branch_id);
    }
  }, [user]);

  useEffect(() => {
    if (item.branch_id) {
      void (async () => {
        await fetchModalities(item.branch_id);
      })();
    }
  }, [item.branch_id]);

  useEffect(() => {
    if (item.modality_id) {
      void (async () => {
        await fetchTestTypes(item.modality_id);
      })();
    }
  }, [item.modality_id]);

  useEffect(() => {
    if (show && isNum(item.id)) {
      void (async () => {
        await fetchPatientReport(item);
        setIsModalShown(true);
      })();
    }
  }, [show, item]);

  useEffect(() => {
    if (isNum(values.modality_id)) {
      void (async () => {
        await fetchTestTypes(values.modality_id);
      })();
    }
  }, [values.modality_id]);

  return (
    <Transition appear show={isModalShown} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-10 max-w-2xl"
        onClose={() => onCloseModal()}>
        <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />

        <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
          <div className="flex min-h-full items-end justify-center p-4 text-center lg:items-center lg:p-0">
            <DialogPanel
              style={{width: "1200px"}}
              className="relative transform rounded-lg bg-white text-left shadow-xl  transition-all lg:my-8 w-[calc(100%-62px)]">
              <div className="bg-white px-4 p-1 lg:p-4 lg:pb-2 border-b-2">
                <div className="lg:flex lg:items-start">
                  <div className="text-center lg:mt-0 lg:text-left w-full">
                    <div className="flex justify-between w-full">
                      <DialogTitle
                        as="h3"
                        className="text-base font-semibold leading-6 text-gray-900">
                        Edit Patient Report
                      </DialogTitle>
                      <CloseIcon
                        className="h-6 w-6 text-gray-500"
                        onClick={() => onCloseModal()}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="px-4 p-1">
                <div className="my-2 mb-3">
                  <div className="items-center">
                    <h4 className="text-md font-bold text-black">
                      Patient Details
                    </h4>
                  </div>

                  <div className="p-2 lg:w-[50%] flex justify-between my-2 gap-1">
                    <DataLabel label="Name" value={values?.patient_name} />
                    <DataLabel label="Age" value={values?.age} />
                    <DataLabel label="Gender" value={values?.gender} />
                  </div>

                  <div className="items-center">
                    <h4 className="text-md font-bold text-black">
                      Test Details
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-3 gap-x-5 gap-y-5">
                    <LabelSelectBox
                      label="Modality"
                      value={values.modality_id}
                      setValue={option =>
                        setFieldValue("modality_id", option.value)
                      }
                      options={modalities}
                      touched={touched.modality_id}
                      errorText={errors.modality_id}
                    />
                    <LabelSelectBox
                      label="Test Type"
                      value={values.test_type_id}
                      setValue={option =>
                        setFieldValue("test_type_id", option.value)
                      }
                      options={testTypes}
                      touched={touched.test_type_id}
                      errorText={errors.test_type_id}
                    />
                    <LabelWithInput
                      label="Report Title"
                      value={values.report_title}
                      onChange={(text: any) =>
                        setFieldValue("report_title", text.target.value)
                      }
                      errorText={errors.report_title}
                    />

                    <LabelSelectBox
                      label="Priority"
                      value={values.priority_type}
                      setValue={option =>
                        setFieldValue("priority_type", option.value)
                      }
                      options={priority_options}
                      touched={touched.priority_type}
                      errorText={errors.priority_type}
                    />

                    <LabelSelectBox
                      label="Result"
                      value={values.results_type}
                      setValue={option =>
                        setFieldValue("results_type", option.value)
                      }
                      options={result_status_options}
                      touched={touched.results_type}
                      errorText={errors.results_type}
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
                    <div>
                      <h4 className="text-md font-bold text-black">
                        Upload DCM File
                      </h4>
                    </div>
                    <div className="flex items-center space-x-4 my-2">
                      <label
                        onClick={() => handleFileTypeOptionChange("dcm")}
                        className="flex items-center">
                        {fileUploadOption === "dcm" ? (
                          <FaRegCheckSquare className="h-5 w-5 text-green-500" />
                        ) : (
                          <FaRegSquare className="h-5 w-5 text-gray-700" />
                        )}

                        <span className="ml-2 text-gray-700">DCM</span>
                      </label>

                      <label
                        onClick={() => handleFileTypeOptionChange("jpg")}
                        className="flex items-center">
                        {fileUploadOption === "jpg" ? (
                          <FaRegCheckSquare className="h-5 w-5 text-green-500" />
                        ) : (
                          <FaRegSquare className="h-5 w-5 text-gray-700" />
                        )}
                        <span className="ml-2 text-gray-700">JPGs</span>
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
                          Please upload valid DCM File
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
                      width=""
                      value={String(values.clinical_history)}
                      onChange={value =>
                        onChangeValue("clinical_history", value)
                      }
                    />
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
                      width=""
                      height=""
                      value={values.techniques}
                      onChange={value => onChangeValue("techniques", value)}
                    />
                  </div>
                </div>
              </div>
              <div className="h-[71px] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-4">
                <button
                  onClick={() => onCloseModal()}
                  className="bg-[#6C757D] rounded-[4px] text-base font-semibold px-4 py-[10px]">
                  Back
                </button>
                <button
                  type="button"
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
