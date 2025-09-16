import React, { useEffect, useState } from "react";
import Layout from "@/shared/Layout";
import TableView from "@/components/Patients/TableView";
import CreateModal from "@/components/Patients/CreateModal";
import AvailabilityModal from "@/components/Patients/AvailabilityModal";
import EditModal from "@/components/Patients/EditModal";
import ViewModal from "@/components/Patients/ViewModal";
import DeleteModal from "@/components/Patients/DeleteModal";
import { PatientTypes } from "@/types";
import usePatientForm from "@/hooks/Form/usePatientForm";
import { api } from "@/api/api";
import useAuth from "@/hooks/useAuth";
import { showErrorToast, showSuccessToast } from "@/utils/notify";
import { FormikValues } from "formik";
import { isNum, isStr } from "@/utils/utils";
import useSocket from "@/hooks/useSocket";

const Patients: React.FC = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const socket = useSocket();
  const [list, setList] = useState<PatientTypes[]>([]);
  const [options, setOptions] = useState({
    status: "",
    date: {
      startDate: null,
      endDate: null,
    },
    search: "",
  });

  const {
    patient,
    showCreateModal,
    showEditModal,
    showViewModal,
    showDeleteModal,
    onActionBtnPress,
    onClose,
    showAvailabilityModal,
  } = usePatientForm();

  type optionsType = {
    status: string;
    date: {
      startDate: null;
      endDate: null;
    };
    search: string;
  };

  const fetchPatientList = async (options?: optionsType) => {
    try {
      setIsLoading(true);

      let URL = "";

      if (isNum(user?.client_id) && !isNum(user?.client_branch_id)) {
        URL = api.endpoints.patients.get_by_client + "/" + user.client_id;
      }

      if (isNum(user?.client_branch_id)) {
        URL =
          api.endpoints.patients.get_by_branch + "/" + user.client_branch_id;
      }

      if (!isStr(URL)) {
        return;
      }

      const { status: apiStatus, data: apiData } = await api.post(URL, options);
      if (apiStatus === 200) {
        setIsLoading(false);
        const { statusCode, data } = apiData;
        if (statusCode === 200) {
          setList(data);
        }
      } else {
        setIsLoading(false);
      }
    } catch (e) {
      setIsLoading(false);
      setList([]);
    }
  };
  const onSubmitForm = async (params: PatientTypes | FormikValues) => {
    if (!user.id) {
      showErrorToast("Invalid User Id");
      return;
    }
    try {
      setIsLoading(true);
      const headers = {
        "Content-Type": "application/json",
      };
      const { status: apiStatus, data: apiData } = await api.post(
        api.endpoints.patients.create,
        JSON.stringify(params),
        headers
      );
      if (apiStatus === 200) {
        setIsLoading(false);
        const { statusCode, message, error } = apiData;
        if (statusCode === 200) {
          await fetchPatientList(options);
          onClose("create");
          showSuccessToast(message);
        } else {
          showErrorToast(error);
        }
      }
    } catch (e) {
      setIsLoading(false);
      showErrorToast("Something went wrong,please try in sometime");
    }
  };

  const onSubmitEditForm = async (params: PatientTypes | FormikValues) => {
    if (!params.id) {
      showErrorToast("Invalid Id");
      return;
    }
    if (!user.id) {
      showErrorToast("Invalid User Id");
      return;
    }
    try {
      setIsLoading(true);
      const API_URL = `${api.endpoints.patients.update}/${params.id}`;
      const headers = {
        "Content-Type": "application/json",
      };
      const { status: apiStatus, data: apiData } = await api.put(
        API_URL,
        JSON.stringify(params),
        headers
      );
      if (apiStatus === 200) {
        setIsLoading(false);
        const { statusCode, message, error } = apiData;
        if (statusCode === 200) {
          await fetchPatientList(options);
          onClose("edit");
          showSuccessToast(message);
        } else {
          showErrorToast(error);
        }
      }
    } catch (e) {
      setIsLoading(false);
      showErrorToast("Something went wrong,please try in sometime");
    }
  };

  const onDelete = async (params: PatientTypes | FormikValues) => {
    if (!params.id) {
      showErrorToast("Invalid Id");
      return;
    }
    try {
      setIsLoading(true);
      const API_URL = `${api.endpoints.patients.delete}/${params.id}`;
      const { status: apiStatus, data: apiData } = await api.post(
        API_URL,
        JSON.stringify(params)
      );
      if (apiStatus === 200) {
        setIsLoading(false);
        const { statusCode, error } = apiData;
        if (statusCode === 200) {
          await fetchPatientList(options);
          onClose("change-status");
          showSuccessToast("Patient Inactive successfully");
        } else {
          showErrorToast(error);
        }
      }
    } catch (e) {
      setIsLoading(false);
      showErrorToast("Something went wrong,please try in sometime");
    }
  };

  const changeStatus = async (params: PatientTypes | FormikValues) => {
    if (!params.id) {
      showErrorToast("Invalid Id");
      return;
    }
    try {
      setIsLoading(true);

      const headers = {
        "Content-Type": "application/json",
      };

      params = {
        ...params,
        estatus: params.estatus === 1 ? 0 : 1,
      };

      const { status: apiStatus, data: apiData } = await api.post(
        api.endpoints.patients.changeStatus,
        JSON.stringify(params),
        headers
      );
      if (apiStatus === 200) {
        setIsLoading(false);
        const { statusCode, error } = apiData;
        if (statusCode === 200) {
          await fetchPatientList(options);
          onClose("change-status");
          showSuccessToast(
            params.estatus === 1
              ? "Patient Activated successfully"
              : "Patient Deactivated successfully"
          );
        } else {
          showErrorToast(error);
        }
      }
    } catch (e) {
      setIsLoading(false);
      showErrorToast("Something went wrong,please try in sometime");
    }
  };

  useEffect(() => {
    void (async () => {
      await fetchPatientList(options);
    })();
  }, []);

   useEffect(() => {
    void (async () => {
      await fetchPatientList(options);
    })();
  }, [options]);



  useEffect(() => {
    if (socket) {
      socket.connect();
      socket.on("patient-created", async () => {
        await fetchPatientList(options);
      });
      socket.on("patient-update", async () => {
        await fetchPatientList(options);
      });
      socket.on("console-patient-create-diagnostics", async () => {
        await fetchPatientList(options);
      });

      return () => {
        socket.off();
        socket.disconnect();
      };
    }
  }, [socket, options]);

  return (
    <Layout isLoading={isLoading}>
      <div className="flex flex-col items-center pt-[1.125rem]">
        <TableView
          fetchPatientList={fetchPatientList}
          options={options}
          setOptions={setOptions}
          list={list}
          onActionBtnPress={onActionBtnPress}
        />
      </div>
      {showCreateModal && (
        <CreateModal
          show={showCreateModal}
          onClose={onClose}
          onSubmit={onSubmitForm}
        />
      )}
      {showViewModal && (
        <ViewModal patient={patient} show={showViewModal} onClose={onClose} />
      )}
      {showEditModal && (
        <EditModal
          show={showEditModal}
          patient={patient}
          onSubmit={onSubmitEditForm}
          onClose={onClose}
        />
      )}
      {showDeleteModal && (
        <DeleteModal
          patient={patient}
          show={showDeleteModal}
          onClose={onClose}
          onSubmit={onDelete}
        />
      )}

      {showAvailabilityModal && (
        <AvailabilityModal
          item={patient}
          show={showAvailabilityModal}
          onClose={onClose}
          onSubmit={changeStatus}
        />
      )}
    </Layout>
  );
};

export default Patients;
