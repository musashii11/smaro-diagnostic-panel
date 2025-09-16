import axios from "axios";
import {getApiToken} from "@/storage/storage";
import {ensureHTTPS} from "@/utils/utils";
import {store} from "@/store/store";
import {logOut} from "@/store/reducers/auth.slice";

export const BASE_URL = import.meta.env.VITE_BASE_URL;
export const OHIF_SERVER_URL = import.meta.env.VITE_OHIF_SERVER_URL;
export const SOCKET_SERVER_URL = import.meta.env.VITE_SOCKET_SERVER_URL;
export const AWS_BUCKET_URL = import.meta.env.VITE_AWS_BUCKET_URL;

export const api = {
  get: async (url: string, params: any) => {
    const token = getApiToken();
    url = ensureHTTPS(url);
    const config = {
      headers: {
        Token: token,
      },
      params,
    };
    return axios.get(url, config);
  },

  post: async (url: string, formData: any, headers = {}) => {
    const token = getApiToken();
    const config = {
      method: "post",
      url: ensureHTTPS(url),
      headers: {
        ...headers,
        Token: token,
      },
      data: formData,
    };
    return axios(config);
  },
  put: async (url: string, params: any, headers = {}) => {
    const token = getApiToken();
    const config = {
      method: "put",
      url: ensureHTTPS(url),
      headers: {
        ...headers,
        Token: token,
      },
      data: params,
    };
    return axios(config);
  },
  delete: async (url: string, params: any, headers = {}) => {
    const token = getApiToken();
    const config = {
      method: "delete",
      url: ensureHTTPS(url),
      headers: {
        ...headers,
        Token: token,
      },
      data: params,
    };
    return axios(config);
  },
  endpoints: {
    auth: {
      login: BASE_URL + "/auth/client/login",
      forgot_password: BASE_URL + "/auth/client/forget-password",
      verify_otp: BASE_URL + "/auth/client/verify-otp",
      reset_password: BASE_URL + "/auth/client/reset-password",
    },
    profile: {
      update_profile: BASE_URL + "/profiles/update",
      change_password: BASE_URL + "/auth/client/change-password",
    },
    patients: {
      get: BASE_URL + "/patient",
      get_by_client: BASE_URL + "/get/client/patient/list",
      get_by_branch: BASE_URL + "/get/branch/patient/list",
      create: BASE_URL + "/patient/create",
      update: BASE_URL + "/patient/update",
      delete: BASE_URL + "/patient/deactivate",
      activate: BASE_URL + "/patient/activate",
      changeStatus: BASE_URL + "/patient/change-status",
    },
    report: {
      get_by_patient_id: BASE_URL + "/diagnostics/patient/report/by-patient-id",
      get: BASE_URL + "/diagnostics/patient/report",
      view: BASE_URL + "/diagnostics/patient/report/by-patient-id",
      create: BASE_URL + "/diagnostics/patient/report/create",
      create_report_with_patient:
        BASE_URL + "/diagnostics/create/patient/create/report",
      update: BASE_URL + "/diagnostics/patient/report/update",
      delete: BASE_URL + "/patient/deactivate",
      get_by_branch_id: BASE_URL + "/diagnostics/report/list",
      get_multiple_reports: BASE_URL + "/get/multiple-report",
      mergeReport: BASE_URL + "/create/multiple/reports",
    },
    report_analysis: {
      get: BASE_URL + "/patient/report/analysis",
      update: BASE_URL + "/patient/report/analysis/update",
      reportPDF: BASE_URL + "/patient/report/analysis/pdf",
      assign_radiologist: BASE_URL + "/patient/report/analysis/radiologist",
    },
    template: {
      create: BASE_URL + "/report-templates",
      get_all: BASE_URL + "/report-templates/get-all",
      get: BASE_URL + "/report-templates",
      update: BASE_URL + "/report-templates",
      get_radiologist_templates:
        BASE_URL + "/report-templates/template/by/radiologist-id",
      search: BASE_URL + "/report-templates/radiologist/template/search",
      delete: BASE_URL + "/report-templates/delete",
    },
    branch: {
      by_client_id: BASE_URL + "/branch/get/by/client",
      get: BASE_URL + "/branch/get-all-branches",
      create: BASE_URL + "/branch/create",
      update: BASE_URL + "/branch/update",
      delete: BASE_URL + "/branch/delete",
      changeStatus: BASE_URL + "/branch/change-status",
      get_by_report_id: BASE_URL + "/branch/by/report-id",
    },
    dashboard: {
      preview: BASE_URL + "/dashboard/preview",
      report: BASE_URL + "/dashboard/report/list",
    },
    upload: {
      image: BASE_URL + "/upload/picture",
      document: BASE_URL + "/upload/picture",
      multiple_images: BASE_URL + "/upload/multiple/picture",
    },
    organisation: {
      get: BASE_URL + "/organisation/get-all",
    },
    radiologist: {
      get: BASE_URL + "/radiologist/branchwise",
      create: BASE_URL + "/radiologist/create",
      update: BASE_URL + "/radiologist/update",
      delete: BASE_URL + "/radiologist/delete",
      changeStatus: BASE_URL + "/radiologist/change-status",
    },
    doctors: {
      get: BASE_URL + "/doctors",
      getByBranchId: BASE_URL + "/doctors/get/by/branch",
      create: BASE_URL + "/doctors/create",
      report_create: BASE_URL + "/report/doctors/create",
      update: BASE_URL + "/doctors/update",
      changeStatus: BASE_URL + "/doctors/change-status",
    },
    state: {
      get: BASE_URL + "/getStates",
    },
    modality: {
      get: BASE_URL + "/modality",
      get_available_modality: BASE_URL + "/branch/available/modality",
    },
    test_type: {
      get: BASE_URL + "/test-type",
      get_by_modality: BASE_URL + "/test-type/by/modality-id",
    },
    dicom: {
      upload: BASE_URL + "/upload/orthanc",
    },
    ml: {
      get: BASE_URL + "/report-ml",
    },
    message: {
      init: BASE_URL + "/chat/sender/init/conversation",
      get: BASE_URL + "/chat/get/messages",
      categories: BASE_URL + "/chat/categories",
      conversations: BASE_URL + "/chat/sender/conversations",
    },
    wallet: {
      get: BASE_URL + "/point-credit",
      balance: BASE_URL + "/wallet-balance/branch",
      view: BASE_URL + "/point-credit",
      create: BASE_URL + "/point-credit/create",
      update: BASE_URL + "/point-credit/update",
      activate: BASE_URL + "/patient/activate",
      deactivate: BASE_URL + "/patient/deactivate",
      createOrder: BASE_URL + "/wallet/create-order",
      creditHistory: BASE_URL + "/wallet/credit-history",
      debitHistory: BASE_URL + "/wallet/debit-history",
    },
    pricing: {
      getAllPrice: BASE_URL + "/client/test/price/by-client-id",
    },
    user: {
      get: BASE_URL + "/branch/user/get-all",
      create: BASE_URL + "/branch/user/create",
      update: BASE_URL + "/branch/user/update",
      delete: BASE_URL + "/branch/user/delete",
      activate: BASE_URL + "/branch/user/activate",
      changeStatus: BASE_URL + "/branch/user/change-status",
    },
    roles: {
      get: BASE_URL + "/roles",
      create: BASE_URL + "/roles/create",
      update: BASE_URL + "/roles/update",
      delete: BASE_URL + "/roles/delete",
    },
    medical_council: {
      get: BASE_URL + "/medical-councils",
    },
    medical_degree: {
      get: BASE_URL + "/medical-degrees",
    },
    medical_colleges: {
      get: BASE_URL + "/medical-colleges",
    },
    speciality: {
      get: BASE_URL + "/speciality",
    },
    authCheck: BASE_URL + "/check-auth-status",
    reportImages: {
      create: BASE_URL + "/patient/report/analysis/image/create",
      get: BASE_URL + "/patient/report/analysis/image",
      update: BASE_URL + "/patient/report/analysis/image/update",
    },
    radiologistSignature: {
      create: BASE_URL + "/radiologist/signature/create",
      get: BASE_URL + "/radiologist/signature",
      update: BASE_URL + "/radiologist/signature/update",
      delete: BASE_URL + "/radiologist/signature/delete",
    },
    getDocument: {
      pdf: BASE_URL + "/patient/report/pdf",
      docx: BASE_URL + "/patient/report/docx",
    },
    images_to_dicom: {
      convert: BASE_URL + "/upload_dcm_files/",
    },
    fcm: {
      post: BASE_URL + "/register-fcm-token",
    },
    invoice: {
      get_all: BASE_URL + "/diagnostics/invoice/get/all",
      get: BASE_URL + "/diagnostics/invoice/view",
      create_order: BASE_URL + "/diagnostics/invoice/create-order",
      update_payment_status: BASE_URL + "/diagnostics/invoice/update/status",
    },
    report_chat : {
      chat : BASE_URL + "/report/chat"
    },
    notification : {
      get : BASE_URL + "/notification/report/branch",
      read : BASE_URL + "/notification/report/branch/read"
    }
  },
};

axios.interceptors.response.use(
  response => {
    const {statusCode, error} = response.data;
    if (
      response.status === 200 &&
      statusCode === 404 &&
      error === "unauthenticated"
    ) {
      // Dispatch logOut action from Redux store
      store.dispatch(logOut());
    }
    return response;
  },
  error => {
    return Promise.reject(error);
  },
);
