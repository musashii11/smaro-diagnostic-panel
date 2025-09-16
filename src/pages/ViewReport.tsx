import React, {useEffect, useState} from "react";
import ReportTabs from "@/components/ViewReport/ReportTabs";
import {useLocation} from "react-router-dom";
import Layout from "@/shared/Layout";
import {isStr} from "@/utils/utils";
import {api} from "@/api/api";
import {ReportAnalysisTypes} from "@/types";
import {initialAnalysisValues} from "@/types/ReportAnalysisTypes";

interface ImageProps {
  output_image: string;
  fracture_flag: string;
}

const ViewReport: React.FC = () => {
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [images, setImages] = useState<ImageProps[]>([]);

  const [analysis, setAnalysis] = useState<ReportAnalysisTypes>(
    initialAnalysisValues,
  );

  const getMlAnalysis = async (params: ReportAnalysisTypes) => {
    try {
      const headers = {
        "Content-Type": "application/json",
      };
      const data = JSON.stringify({
        reportid: params.id,
        studyid: params.patient_study_id,
        patientid: params.patient_id,
      });
      setIsLoading(true);
      const {status: apiStatus, data: apiData} = await api.post(
        api.endpoints.ml.get,
        data,
        headers,
      );
      if (apiStatus === 200) {
        setIsLoading(false);
        const {statusCode, data} = apiData;
        if (statusCode === 200) {
          setImages(data);
        }
      }
    } catch (e) {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isStr(analysis?.patient_study_id)) {
      void (async () => {
        await getMlAnalysis(analysis);
      })();
    }
    
  }, [analysis]);

  useEffect(() => {
    if (location.state) {
      setAnalysis(location.state.analysis);
    }
  }, [location]);

  return (
    <Layout>
      <div className="mx-2 p-2">
        <ReportTabs analysis={analysis} images={images} isLoading={isLoading} />
      </div>
    </Layout>
  );
};

export default ViewReport;
