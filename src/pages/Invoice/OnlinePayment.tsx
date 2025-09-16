import React, {useEffect, useState} from "react";

import {api} from "@/api/api";
import View from "@/components/Invoice/View";

import {showErrorToast} from "@/utils/notify";

import {FiLoader} from "react-icons/fi";
import {useParams} from "react-router-dom";
import {isNum, isStr} from "@/utils/utils";

import {defaultInvoiceValues, InvoiceTypes} from "@/types/InvoiceTypes";

const OnlinePayment: React.FC = () => {
  const {id} = useParams();
  const [invoice, setInvoice] = useState<InvoiceTypes>(defaultInvoiceValues);

  const fetchInvoice = async () => {
    if (!isStr(id)) {
      showErrorToast("Invalid invoice id");
      return;
    }
    try {
      const API_URL = `${api.endpoints.invoice.get}/${id}`;

      const {status: apiStatus, data: apiData} = await api.get(API_URL, {});
      if (apiStatus === 200) {
        const {statusCode, data, error} = apiData;
        if (statusCode === 200) {
          setInvoice(data);
        } else {
          showErrorToast(error);
        }
      }
    } catch (e) {
      showErrorToast("Something went wrong,please try again");
    }
  };

  useEffect(() => {
    (async () => {
      await fetchInvoice();
    })();
  }, [id]);

  return isNum(invoice?.id) ? (
    <View invoice={invoice} onRefresh={fetchInvoice} />
  ) : (
    <div className="w-screen h-screen bg-white flex justify-center items-center">
      <FiLoader
        size={28}
        className="fill-purple-600 text-purple-600 animate-spin"
      />
    </div>
  );
};

export default OnlinePayment;
