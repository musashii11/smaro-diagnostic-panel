import {PatientTypes} from "@/types";
import {useState} from "react";

export default function usePatientForm() {
  const initialValues: PatientTypes = {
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
  };
  const [patient, setPatient] = useState<PatientTypes>(initialValues);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  

  const onActionBtnPress = (action: string, item?: PatientTypes) => {
    if (item !== undefined && item !== null) {
      setPatient(item);
    }
    if (action === "add") {
      setShowCreateModal(true);
    }
    if (action === "edit") {
      setShowEditModal(true);
    }

    if (action === "delete") {
      setShowDeleteModal(true);
    }
    if (action === "view") {
      setShowViewModal(true);
    }
    if (action === "show-report") {
      setShowReportModal(true);
    }
    if (action === "change-status") {
      setShowAvailabilityModal(true);
    }
  };

  const onClose = (
    action:
      | "create"
      | "edit"
      | "view"
      | "delete"
      | "show-report"
      | "assign-users"
      | "change-status",
  ) => {
    setPatient(initialValues);
    if (action === "create") {
      setShowCreateModal(false);
    }
    if (action === "edit") {
      setShowEditModal(false);
    }

    if (action === "delete") {
      setShowDeleteModal(false);
    }
    if (action === "view") {
      setShowViewModal(false);
    }
    if (action === "show-report") {
      setShowReportModal(false);
    }
    if (action === "change-status") {
      setShowAvailabilityModal(false);
    }
  };

  return {
    initialValues,
    patient,
    setPatient,
    showCreateModal,
    setShowCreateModal,
    showEditModal,
    setShowEditModal,
    showDeleteModal,
    setShowDeleteModal,
    showViewModal,
    setShowViewModal,
    onActionBtnPress,
    onClose,
    showReportModal,
    setShowReportModal,
    showAvailabilityModal,
    setShowAvailabilityModal,
  };
}
