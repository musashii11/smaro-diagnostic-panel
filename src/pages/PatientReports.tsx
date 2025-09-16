import React, {useEffect, useState} from "react";
import Layout from "@/shared/Layout";
import TableContainer from "@/components/Common/TableContainer";
import ViewTable from "@/components/PatientReports/ViewTable";
import {useLocation, useNavigate, useParams} from "react-router-dom";
import {api} from "@/api/api";
import {notify, showErrorToast, showSuccessToast} from "@/utils/notify";

import {PatientTypes, ReportAnalysisTypes} from "@/types";
import CreateModal from "@/components/PatientReports/CreateModal";
import EditModal from "@/components/PatientReports/EditModal";
import {isNum} from "@/utils/utils";
import {initialAnalysisValues} from "@/types/ReportAnalysisTypes";

const PatientReports: React.FC = () => {
  const location = useLocation();
  const {id: patient_id} = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [report, setReport] = useState<ReportAnalysisTypes>(
    initialAnalysisValues,
  );
  const [patient, setPatient] = useState<PatientTypes>({
    PatientID: "",
    address: "",
    age: 0,
    branch_id: 0,
    client_id: 0,
    dob: null,
    estatus: 0,
    gender: "",
    id: 0,
    inserted_time: "",
    patient_email: "",
    patient_mobile: "",
    patient_name: "",
    total_report_count: 0,
  });

  const [reports, setReports] = useState<ReportAnalysisTypes[]>([]);

  const onSubmitCreateForm = async (params: ReportAnalysisTypes) => {
    if (!params.patient_id) {
      notify("Invalid Patient Id");
      return;
    }
    try {
      const headers = {
        "Content-Type": "application/json",
      };
      setIsLoading(true);
      const response = await api.post(
        api.endpoints.report.create,
        JSON.stringify(params),
        headers,
      );
      const {status: apiStatus, data: apiData} = response;

      if (apiStatus === 200) {
        const {statusCode, message, error} = apiData;
        if (statusCode === 200) {
          setShowCreateModal(false);
          showSuccessToast(message);
          await fetchPatientReports(patient.id);
        } else {
          if (error) {
            if (statusCode === 401) {
              showErrorToast(
                "Insufficient Balance Please Recharge your Wallet!",
              );
            } else {
              showErrorToast(message ? message : error);
            }
          } else {
            showErrorToast(message);
          }
        }
      }
      setIsLoading(false);
    } catch (e) {
      setIsLoading(false);
      showErrorToast("Something went wrong,please try in sometime");
    }
  };

  const onSubmitEditForm = async (params: ReportAnalysisTypes) => {
    if (!params.id) {
      notify("Invalid Report Id");
      return;
    }
    if (!params.patient_id) {
      notify("Invalid Patient Id");
      return;
    }

    params = {...params,branch_id : params.client_id}
    try {
      const headers = {
        "Content-Type": "application/json",
      };
      setIsLoading(true);
      const API_URL = `${api.endpoints.report.update}/${params.id}`;
      const response = await api.put(API_URL, JSON.stringify(params), headers);
      const {status: apiStatus, data: apiData} = response;

      if (apiStatus === 200) {
        const {statusCode, message} = apiData;
        if (statusCode === 200) {
          setShowEditModal(false);
          showSuccessToast(message);
          await fetchPatientReports(patient.id);
        } else {
          showErrorToast(message);
        }
      }
      setIsLoading(false);
    } catch (e) {
      setIsLoading(false);
      showErrorToast("Something went wrong,please try in sometime");
    }
  };

  const fetchPatientReports = async (id: number) => {
    try {
      if (!isNum(id)) {
        return;
      }
      setIsLoading(true);
      const {status: apiStatus, data: apiData} = await api.get(
        api.endpoints.report.get_by_patient_id + "/" + id,
        {},
      );
      if (apiStatus === 200) {
        const {statusCode, error, data} = apiData;
        if (statusCode === 200) {
          setReports(data);
        } else {
          showErrorToast(error);
        }
      }
      setIsLoading(false);
    } catch (e) {
      setIsLoading(true);
      showErrorToast(JSON.stringify(e));
    }
  };

  const onPressActionBtn = (item: ReportAnalysisTypes) => {
    setReport(item);
    setShowEditModal(true);
  };

  useEffect(() => {
    if (location.state.patient) {
      setPatient(location.state.patient);

      if (location.state.action === "create-new-report") {
        setShowCreateModal(true);
      }
    }
  }, []);

  useEffect(() => {
    if (isNum(Number(patient_id))) {
      void (async () => {
        await fetchPatientReports(Number(patient_id));
      })();
    }
  }, [patient_id]);

  return (
    <Layout isLoading={isLoading}>
      <div className="flex flex-col pt-[1rem]">
        <div className="w-full px-[31px] mt-2">
          <div className="flex gap-2 flex-row w-full justify-between content-center text-right">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-[120px] focus:outline-none text-white bg-purple-700 hover:bg-purple-800 focus:ring-4 focus:ring-purple-300 font-medium rounded-lg text-sm px-5 py-2.5 mb-2 dark:bg-purple-600 dark:hover:bg-purple-700 dark:focus:ring-purple-900">
              Back
            </button>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="w-[220px] focus:outline-none text-white bg-green-700 hover:bg-green-800 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2 dark:bg-green-600 dark:hover:bg-green-700 dark:focus:ring-green-800">
              Add New Report
            </button>
          </div>
        </div>
        <div className="px-8 mt-3 w-full">
          <TableContainer>
            <ViewTable
              patient={patient}
              list={reports}
              onPressActionBtn={onPressActionBtn}
            />
          </TableContainer>
        </div>
      </div>
      {showCreateModal && (
        <CreateModal
          show={showCreateModal}
          setShow={setShowCreateModal}
          patient={patient}
          onSubmit={onSubmitCreateForm}
        />
      )}
      {showEditModal && (
        <EditModal
          show={showEditModal}
          setShow={setShowEditModal}
          item={report}
          onSubmit={onSubmitEditForm}
        />
      )}
    </Layout>
  );
};

export default PatientReports;
