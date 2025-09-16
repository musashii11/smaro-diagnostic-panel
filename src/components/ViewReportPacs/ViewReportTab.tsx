import React, {Fragment, useEffect, useState} from "react";
import {api, AWS_BUCKET_URL} from "@/api/api";
import {showErrorToast, showSuccessToast} from "@/utils/notify";
import {ReportAnalysisTypes} from "@/types";
import {initialAnalysisValues} from "@/types/ReportAnalysisTypes";
import {isArray, isNum, isStr} from "@/utils/utils";
import {FaRegEdit} from "react-icons/fa";
import {MdPreview} from "react-icons/md";
import EditReportAnalysis from "@/components/ViewReportPacs/EditReportAnalysis";
import ViewReportAnalysis from "@/components/ViewReportPacs/ViewReportAnalysis";

interface Props {
  title: string;
  analysis: ReportAnalysisTypes;
}

const ViewReportTab: React.FC<Props> = ({title, analysis}) => {
  const [patientReport, setPatientReport] = useState<ReportAnalysisTypes>(
    initialAnalysisValues,
  );
  const [images, setImages] = useState<string[]>([]);
  const [isEditEnabled, setIsEditEnabled] = useState(true);

  const fetchReportImages = async () => {
    try {
      if (!isNum(analysis.report_analysis_id)) {
        return;
      }
      const {data: apiData} = await api.get(
        `${api.endpoints.reportImages.get}/${analysis.report_analysis_id}`,
        {},
      );
      const {data, statusCode} = apiData;
      if (statusCode === 200) {
        const _map = data.map((item: {image: string}) => {
          return `${AWS_BUCKET_URL}/${item.image}`;
        });
        setImages(_map);
      }
    } catch (e) {
      showErrorToast("Something went wrong");
    }
  };

  const onSubmitForm = async (params: ReportAnalysisTypes) => {
    try {
      if (!isNum(params?.id)) {
        return;
      }

      if (!isStr(params?.patient_study_id)) {
        showErrorToast("Invalid Study Id");
        return;
      }

      if (!isStr(params?.patient_study_instance_id)) {
        showErrorToast("Invalid Study Instance Id");
        return;
      }

      const headers = {
        "Content-Type": "application/json",
      };
      const {status, data} = await api.put(
        `${api.endpoints.report.update}/${params?.id}`,
        params,
        headers,
      );

      await api.put(api.endpoints.report_analysis.assign_radiologist, params, headers)

      if (status === 200) {
        const {statusCode, error, message} = data;
        if (statusCode === 200) {
          await getPatientReport(params.id);
          showSuccessToast(message);
        } else {
          showErrorToast(error);
        }
      }
    } catch (e) {
      showErrorToast("Something went wrong,please try in sometime");
    }
  };

  const getPatientReport = async (id: number) => {
    try {
      if (!isNum(id)) {
        return;
      }
      const API_URL = api.endpoints.report.get + "/" + id;
      const {status: apiStatus, data: apiData} = await api.get(API_URL, {});

      if (apiStatus === 200) {
        const {statusCode, data} = apiData;
        if (statusCode === 200 && isArray(data)) {
          const result = data[0];
          setPatientReport((prevReport: any) => ({
            ...prevReport,
            ...result,
          }));
        }
      } else {
        setPatientReport(initialAnalysisValues);
      }
    } catch (e) {
      setPatientReport(initialAnalysisValues);
    }
  };

  useEffect(() => {
    if (isNum(analysis?.id)) {
      void (async () => {
        await getPatientReport(analysis.id);
        await fetchReportImages();
      })();
    }
  }, [analysis.id]);

  return (
    <Fragment>
      <div className="flex flex-row justify-between mb-2">
        <h3 className="text-lg font-bold text-black">{title}</h3>

        <button
          type="button"
          onClick={() => setIsEditEnabled(!isEditEnabled)}
          className="flex flex-row gap-x-1 items-center content-center text-xs focus:outline-none text-white bg-purple-700 font-medium rounded-lg p-1.5">
          <span>
            {isEditEnabled ? (
              <MdPreview fontSize={15} className="text-white" />
            ) : (
              <FaRegEdit fontSize={15} className="text-white" />
            )}
          </span>
          <span>{isEditEnabled ? "View" : "Edit"}</span>
        </button>
      </div>

      {isNum(patientReport?.id) && (
        <Fragment>
          {isEditEnabled ? (
            <EditReportAnalysis
              reportAnalysis={patientReport}
              onSubmitForm={onSubmitForm}
            />
          ) : (
            <ViewReportAnalysis analysis={patientReport} images={images} />
          )}
        </Fragment>
      )}
    </Fragment>
  );
};

export default ViewReportTab;
