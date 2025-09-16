import React, {useEffect, useState} from "react";
import Layout from "@/shared/Layout";
import TableView from "@/components/Invoice/TableView";

import {InvoiceTypes} from "@/types/InvoiceTypes";
import {api} from "@/api/api";
import {showErrorToast} from "@/utils/notify";
import {useNavigate} from "react-router-dom";
import useAuth from "@/hooks/useAuth";
import {isNum} from "@/utils/utils";

const Invoices: React.FC = () => {
  const {user} = useAuth();
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState<InvoiceTypes[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchInvoices = async () => {
    if (!isNum(user?.client_branch_id)) {
      return;
    }
    try {
      setIsLoading(true);
      const {status: apiStatus, data: apiData} = await api.get(
        api.endpoints.invoice.get_all + "/" + user.client_branch_id,
        {},
      );
      if (apiStatus === 200) {
        setIsLoading(false);
        const {statusCode, data} = apiData;
        if (statusCode === 200) {
          setInvoices(data);
        }
      }
    } catch (e) {
      setIsLoading(false);
      showErrorToast("No Invoices found");
    }
  };

  const viewInvoice = (invoiceNo: string) => {
    navigate(`/online/bill/payment/${invoiceNo}`);
  };

  const onPressActionBtn = async (action: string, item: InvoiceTypes) => {
    if (action === "view") {
      if (item !== undefined && item !== null) {
        viewInvoice(item.invoice_no);
      }
    }
  };

  useEffect(() => {
    (async () => {
      await fetchInvoices();
    })();
  }, []);

  return (
    <Layout isLoading={isLoading}>
      <div className="px-2">
        <TableView list={invoices} onPressActionBtn={onPressActionBtn} />
      </div>
    </Layout>
  );
};

export default Invoices;
