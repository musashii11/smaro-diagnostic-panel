import React, {Fragment} from "react";
import {ReportAnalysisTypes} from "@/types";
import LabelHWrap from "@/components/Common/LabelHWrap";
import {formatContent, isStr, isValidUrl} from "@/utils/utils";
import {AWS_BUCKET_URL} from "@/api/api";
import LabelContainer from "../Common/LabelContainer";

const DataLabel = ({label, value}: {label: string; value: any}) => {
  return (
    <div className="w-full">
      <LabelHWrap label={label}>
        <p className="text-black font-bold text-wrap"> - {value}</p>
      </LabelHWrap>
    </div>
  );
};

interface DefaultSectionDataTypes {
  sectionName: string;
  dataName: keyof ReportAnalysisTypes;
}

interface OwnProps {
  analysis: ReportAnalysisTypes;
  images: string[];
}

type Props = OwnProps;

const ViewReportAnalysis: React.FC<Props> = ({images, analysis}) => {
  const defaultSections: DefaultSectionDataTypes[] = [
    {sectionName: "Clinical Information", dataName: "clinical_history"},
    {sectionName: "Template", dataName: "report_template"},
  ];

  const getUrl = (url: string) => {
    return isValidUrl(url) ? url : `${AWS_BUCKET_URL}/${url}`;
  };

  return (
    <div className="w-full p-1 border rounded border-gray-400">
      {analysis.report_title ? (
        <div className="my-5">
          <LabelContainer center bold label="Report Title">
            <h1 className="font-bold underline text-black">
              {analysis.report_title}
            </h1>
          </LabelContainer>
        </div>
      ) : null}
      <div className="w-full grid gap-y-3 border-gray-400 bg-purple-200 p-1">
        <DataLabel
          label="Patient Id"
          value={
            isStr(analysis?.PatientID)
              ? analysis?.PatientID
              : analysis?.patient_id ?? ""
          }
        />
        <DataLabel label="Name" value={analysis?.patient_name} />
        <DataLabel label="Age" value={analysis?.age} />
        <DataLabel label="Gender" value={analysis?.gender} />
        <DataLabel label="Diagnostics" value={analysis?.branch_name} />
        <DataLabel
          label="Referral Doctor"
          value={
            isStr(analysis?.referral_doctor)
              ? analysis?.referral_doctor
              : analysis?.doctor_name ?? ""
          }
        />
        <DataLabel label="Radiologist" value={analysis?.radiologist_name} />
        <DataLabel label="Modality" value={analysis?.modality} />
        <DataLabel label="Code" value={analysis?.short_code} />
        <DataLabel label="Test Type" value={analysis?.test_type} />
        <DataLabel label="Priority" value={analysis?.priority_type} />
      </div>

      <div>
        {isStr(analysis?.clinical_history_file) && (
          <div className="my-1">
            <h4 className="text-black text-sm mb-2 font-bold">Prescription</h4>
            <a
              href={getUrl(String(analysis.clinical_history_file))}
              target="_blank"
              className="h-[35px] w-[150px] p-1 bg-blue-700 content-center items-center text-center rounded text-sm text-white dark:text-white"
              rel="noreferrer">
              View File
            </a>
          </div>
        )}
      </div>

      <div className="w-full my-1">
        {analysis &&
          defaultSections.map((section, index) => (
            <Fragment key={index}>
              <strong className="text-black text-sm mb-2">
                {section.sectionName}
              </strong>
              <div
                className="text-black text-xs"
                dangerouslySetInnerHTML={{
                  __html: formatContent(analysis[section.dataName]),
                }}
              />
            </Fragment>
          ))}
      </div>

      {images.length > 0 && (
        <div>
          <h2 className="font-semibold text-black mb-5">
            Recommendation Images
          </h2>
          <div className="flex flex-wrap gap-10">
            {images.map((image, index) => {
              return (
                <div key={index}>
                  <img className="w-[250px]" src={image} alt="image" />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewReportAnalysis;
