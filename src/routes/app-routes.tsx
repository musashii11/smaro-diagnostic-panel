import {createBrowserRouter} from "react-router-dom";
import Home from "../pages/Home";
import Patients from "../pages/Patients";
import UploadDcmFiles from "../pages/UploadDcmFiles";
import Branch from "../pages/Branch";
import Wallet from "../pages/Wallet";
import PatientReports from "../pages/PatientReports";
import AdvanceSearch from "../pages/AdvanceSearch";
import Messaging from "../pages/Messaging";
import Tasks from "../pages/Tasks";
import CreateTemplate from "@/components/Template/CreateTemplate";
import Profile from "../pages/Profile";
import Users from "../pages/Users";
import ViewReport from "../pages/ViewReport";
import DebitHistoryTable from "@/pages/WalletHistory/DebitHistoryTable";
import CreditHistoryTable from "@/pages/WalletHistory/CreditHistoryTable";
import PricingList from "../pages/PricingList";
import Doctors from "../pages/Doctors";
import NotFound from "@/pages/NotFound";
import Invoices from "@/pages/Invoice/Invoices";
import ViewInvoice from "@/pages/Invoice/ViewInvoice";
import ViewReportPacs from "@/pages/ViewReportPacs";
import Radiologist from "@/pages/Radiologist";

const appRoutes = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/profile",
    element: <Profile />,
  },
  {
    path: "/patients",
    element: <Patients />,
  },
  {
    path: "/radiologist",
    element: <Radiologist />
  },
  {
    path: "/upload-dcm-files",
    element: <UploadDcmFiles />,
  },
  {
    path: "/branches",
    element: <Branch />,
  },
  {
    path: "/doctors",
    element: <Doctors />,
  },
  {
    path: "/users",
    element: <Users />,
  },
  {
    path: "/wallet",
    element: <Wallet />,
  },
  {
    path: "/Pricing-list",
    element: <PricingList />,
  },
  {
    path: "/credit-history",
    element: <CreditHistoryTable list={[]} />,
  },
  {
    path: "/debit-history",
    element: <DebitHistoryTable list={[]} />,
  },
  {
    path: "/patient-reports/:id",
    element: <PatientReports />,
  },
  {
    path: "/advance-search",
    element: <AdvanceSearch />,
  },
  {
    path: "/messaging",
    element: <Messaging />,
  },
  {
    path: "/tasks",
    element: <Tasks />,
  },
  {
    path: "templates/create-new-template",
    element: <CreateTemplate />,
  },
  {
    path: "/patient-report-view/:id",
    element: <ViewReport />,
  },
  {
    path: "/invoices",
    element: <Invoices />,
  },
  {
    path: "online/bill/payment/:id",
    element: <ViewInvoice />,
  },
  {
    path: "/pacs-report-view/:id",
    element: <ViewReportPacs />
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default appRoutes;
