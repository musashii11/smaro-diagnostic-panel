




import React, {useEffect, useState} from "react";
import {InputEvent, ReportAnalysisTypes} from "@/types";
import { showErrorToast} from "@/utils/notify";
import LabelHWrap from "@/components/Common/LabelHWrap";
import CustomInput from "@/components/Common/CustomInput";
import CustomSelectBox from "@/components/Common/CustomSelectBox";
import DiagnosisSection from "@/components/ViewReport/DiagnosisSection";

import {api} from "@/api/api";
import {isNum, isStr} from "@/utils/utils";
import {FormikValues, useFormik} from "formik";
import {initialAnalysisValues} from "@/types/ReportAnalysisTypes";
import MultipleFileUpload from "../Common/MultipleFileUpload";

interface DefaultSectionDataTypes {
  sectionName: string;
  dataName: keyof ReportAnalysisTypes;
  isEditable: boolean;
}

interface TemplateDataTypes {
  id: number;
  test_type_id: number;
  modality_id: number;
  report_template_name: string;
  template: string;
}

interface OptionsTypes {
  value: any;
  label: string;
  color?: string;
}

type TemplateOptionTypes = TemplateDataTypes & OptionsTypes;

interface OwnProps {
  reportAnalysis: ReportAnalysisTypes;
  onSubmitForm: (params: ReportAnalysisTypes) => void;
}

type Props = OwnProps;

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

const priority_options = [
  {label: "Select Priority", value: "", color: "black"},
  {label: "Emergency", value: "Emergency", color: "black"},
  {label: "Normal", value: "Normal", color: "black"},
];

const EditReportAnalysis: React.FC<Props> = ({
  reportAnalysis,
  onSubmitForm,
}) => {
  const [modalities, setModalities] = useState<any[]>([]);
  const [testTypes, setTestTypes] = useState<any[]>([]);
  const [templates, setTemplates] = useState<TemplateOptionTypes[]>([]);
  const [radiologists, setRadiologists] = useState<any[]>([]);
  const [user, setUser] = useState<number>(0)

  const defaultSections: DefaultSectionDataTypes[] = [
    {
      sectionName: "Clinical Information",
      dataName: "clinical_history",
      isEditable: true,
    },
    {sectionName: "Template", dataName: "report_template", isEditable: false},
  ];

  const {values, setFieldValue, handleSubmit} = useFormik({
    initialValues: initialAnalysisValues,
    onSubmit: (params: FormikValues) => {
      onSubmitForm({
        ...reportAnalysis,
        ...params,
      });
    },
  });

  const onChangeInputValue = (
    type: keyof ReportAnalysisTypes,
    e: InputEvent,
  ) => {
    void setFieldValue(type, e.target.value);
  };

  const getTemplates = async () => {
    try {
      if (!isNum(user)) {
        return;
      }
      const headers = {
        "Content-Type": "application/json",
      };
      const params = JSON.stringify({
        radiologist_id: user,
      });
      const { data: apiData, status: apiStatus } = await api.post(
        api.endpoints.template.search,
        params,
        headers,
      );

      if (apiStatus === 200) {
        const { statusCode, data } = apiData;
        if (statusCode === 200) {
          const filtered: TemplateOptionTypes[] = data.map(
            (item: TemplateDataTypes) => {
              return {
                id: item.id,
                label: item.report_template_name,
                value: item.id,
                test_type_id: item.test_type_id,
                modality_id: item.modality_id,
                template: item.template,
              };
            },
          );

          // if (isNum(modality_id)) {
          //   filtered = filtered.filter(
          //     (item) => item.modality_id === modality_id,
          //   );
          // }

          setTemplates(filtered);

        } else {
          showErrorToast(
            "Report templates not found,please add some templates",
          );
        }
      }
    } catch (e) {
      showErrorToast("Report templates not found,please add some templates");
    }
  };

  const fetchRadiologists = async () => {
    const {status, data: apiData} = await api.get(
      api.endpoints.radiologist.get,
      {params:{branch_id: reportAnalysis.branch_id}},
    );
    if (status === 200) {
      const {statusCode, data} = apiData;
      if (statusCode === 200) {
        const list = data.map(
          (item: {id: number; radiologist_name: string}) => {
            return {
              value: item.id,
              label: item.radiologist_name,
              color: "black",
            };
          },
        );
        setRadiologists([
          ...[{label: "Select Radiologist", value: "", color: "black"}],
          ...list,
        ]);
      }
    }
    
  };

  const fetchModalities = async () => {
    const {status: apiStatus, data: apiData} = await api.get(
      api.endpoints.modality.get,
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

  const onChangeModality = async (value: number) => {
    void setFieldValue("test_type_id", null);
    void setFieldValue("modality_id", value);
    await fetchTestTypes(value);
  };

  const onChangeFileValue = (key: keyof ReportAnalysisTypes, value: string | string[]) => {
    void setFieldValue(key, value);
  };

  useEffect(() => {
    void (async () => {
      await fetchModalities();
    })();
  }, []);

  useEffect(() => {
    if (reportAnalysis.modality_id) {
      void (async () => {
        await fetchTestTypes(reportAnalysis.modality_id);
        
      })();
    }
  }, [reportAnalysis.modality_id]);

  useEffect(() => {
    if (isNum(reportAnalysis?.id)) {
      const PatientID = isStr(reportAnalysis?.PatientID)
        ? reportAnalysis?.PatientID
        : reportAnalysis?.patient_id ?? "";
      void setFieldValue("id", reportAnalysis?.id);
      void setFieldValue("PatientID", PatientID);
      void setFieldValue("patient_id", reportAnalysis?.patient_id);
      void setFieldValue("patient_name", reportAnalysis?.patient_name);
      void setFieldValue("age", reportAnalysis?.age);
      void setFieldValue("gender", reportAnalysis?.gender);
      void setFieldValue(
        "referral_doctor",
        isStr(reportAnalysis?.referral_doctor)
          ? reportAnalysis?.referral_doctor
          : reportAnalysis?.doctor_name ?? "",
      );
      void setFieldValue("radiologist_id", reportAnalysis?.radiologist_id)
      void setFieldValue("template_id", reportAnalysis?.template_id)
      void setFieldValue("priority_type", reportAnalysis?.priority_type);
      void setFieldValue("modality_id", reportAnalysis?.modality_id);
      void setFieldValue("test_type_id", reportAnalysis?.test_type_id);
      void setFieldValue("clinical_history", reportAnalysis?.clinical_history);
      void setFieldValue(
        "clinical_history_file",
        reportAnalysis?.clinical_history_file,
      );
      void setFieldValue("techniques", reportAnalysis?.techniques);
      void setFieldValue("report_template", reportAnalysis?.report_template);
      void setFieldValue("report_title", reportAnalysis?.report_title);
      void setFieldValue("client_id", reportAnalysis?.client_id);
      void setFieldValue("branch_id", reportAnalysis?.branch_id);
      void setFieldValue("patient_study_id", reportAnalysis?.patient_study_id);
      void setFieldValue(
        "patient_study_instance_id",
        reportAnalysis?.patient_study_instance_id,
      );

      
      void setFieldValue("report_analysis_id",reportAnalysis.report_analysis_id);
      void setFieldValue("radiologist_id",reportAnalysis.radiologist_id);
      
    }
  }, [reportAnalysis]);


  const onSelectTemplate = (option: TemplateOptionTypes) => {
    void setFieldValue("modality_id", option.modality_id);
    void setFieldValue("test_type_id", option.test_type_id);
    void setFieldValue("template_id", option.id);
    void setFieldValue("report_template", option.template);
    void setFieldValue("report_title", option.label);
    void setFieldValue("template.value", option.value);
  }

  const onSelectRadiologist = (option: {value: number, label: string, color: string}) => {
    void setFieldValue("radiologist_id", option.value);
    setUser(option.value)
    
  }

useEffect(() => {
   getTemplates()
},[user, reportAnalysis.modality_id])

useEffect(() => {
  
 fetchRadiologists();
 
  
},[])



 

  return (
    <div className="w-full p-1 border rounded border-gray-400  lg:h-auto lg:overflow-visible overflow-x-hidden scrolling-touch">
      <div className="w-full grid gap-y-3 border-gray-400 bg-purple-200 p-1">
        <LabelHWrap label="Diagnostics">
          <span className="text-black">{reportAnalysis?.branch_name}</span>
        </LabelHWrap>
        <LabelHWrap label="Radiologist">
          <CustomSelectBox
            label="Select Radiologist"
            value={values.radiologist_id}
            setValue={option => onSelectRadiologist(option)}
            options={radiologists}
            />

        </LabelHWrap>
        <LabelHWrap label = "Template">
          <CustomSelectBox
            label = "Select Template"
            options = {templates}
            setValue = {option => onSelectTemplate(option)}
            value = {values.template.value}
          />
        </LabelHWrap>
        <LabelHWrap label="Report Title">
          <CustomInput
            value={values.report_title}
            onChange={e => onChangeInputValue("report_title", e)}
            placeholder="Enter Report Title"
          />
        </LabelHWrap>
        <LabelHWrap label="Patient Id">
          <CustomInput
            value={values.PatientID}
            onChange={e => onChangeInputValue("PatientID", e)}
            placeholder="Enter Patient Id"
          />
        </LabelHWrap>
        <LabelHWrap label="Patient Name">
          <CustomInput
            value={values.patient_name}
            onChange={e => onChangeInputValue("patient_name", e)}
            placeholder="Enter Patient Name"
          />
        </LabelHWrap>
        <LabelHWrap label="Patient Age">
          <CustomInput
            value={String(values.age)}
            onChange={e => onChangeInputValue("age", e)}
            placeholder="Enter Age"
          />
        </LabelHWrap>
        <LabelHWrap label="Patient Gender">
          <CustomSelectBox
            label="Select Gender"
            value={values.gender}
            setValue={option => setFieldValue("gender", option.value)}
            options={gender_options}
          />
        </LabelHWrap>

        <LabelHWrap label="Referral Doctor">
          <CustomInput
            value={values.referral_doctor}
            onChange={e => onChangeInputValue("referral_doctor", e)}
            placeholder="Enter Referral Doctor"
          />
        </LabelHWrap>

        <LabelHWrap label="Modality">
          <CustomSelectBox
            label="Select Modality"
            value={values.modality_id}
            setValue={option => onChangeModality(option.value)}
            options={modalities}
          />
        </LabelHWrap>
        <LabelHWrap label="Test Type">
          <CustomSelectBox
            label="Select Test Type"
            value={values.test_type_id}
            setValue={option => setFieldValue("test_type_id", option.value)}
            options={testTypes}
          />
        </LabelHWrap>
        <LabelHWrap label="Priority">
          <CustomSelectBox
            label="Select Priority"
            value={values.priority_type}
            setValue={option => setFieldValue("priority_type", option.value)}
            options={priority_options}
          />
        </LabelHWrap>
        
      </div>
      <div className="my-2">
      <MultipleFileUpload
          multiple
          label="Prescription"
          value={values.images}
          setValue={file => onChangeFileValue("images", file)}
        />
      </div>
      <div className="w-full my-3">
        {values &&
          reportAnalysis &&
          defaultSections.map((section, index) => (
            <DiagnosisSection
              key={index}
              sectionName={section.sectionName}
              value={values[section.dataName]}
              dataName={section.dataName}
              onChangeValue={setFieldValue}
              isEditEnabled={section.isEditable}
            />
          ))}
      </div>
      <div className="border-[#CED4DA] w-full flex gap-x-2 justify-end items-center px-1">
        <button
          type="button"
          className="bg-[#6C757D] rounded-[4px] text-base font-semibold text-white px-4 py-[10px]">
          Back
        </button>
        <button
          type="button"
          className="bg-[#0a3a82] rounded-[4px] text-base font-semibold text-white px-4 py-[10px]"
          onClick={() => handleSubmit()}>
          Save
        </button>
      </div>
    </div>
  );
};

export default EditReportAnalysis;

