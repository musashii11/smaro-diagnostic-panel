import React, {useEffect, useState} from "react";
import {IoMdArrowRoundBack} from "react-icons/io";
import {api} from "@/api/api";
import Layout from "@/shared/Layout";
import View from "@/components/Invoice/View";

import {showErrorToast} from "@/utils/notify";

import {FiLoader} from "react-icons/fi";
import {useNavigate, useParams} from "react-router-dom";
import {isNum, isStr} from "@/utils/utils";

import {defaultInvoiceValues, InvoiceTypes} from "@/types/InvoiceTypes";

const ViewInvoice: React.FC = () => {
  const {id} = useParams();
  const navigate = useNavigate();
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

  return (
    <Layout>
      <div className="p-2">
        <button
          className="flex flex-row justify-start text-xs gap-x-1 items-center content-center w-fit h-full p-1 rounded-lg active bg-red-400"
          onClick={() => navigate("/invoices")}>
          <span className="text-white">
            <IoMdArrowRoundBack fontSize={20} />
          </span>
          <span className="text-white">Back To Invoices</span>
        </button>
        {isNum(invoice?.id) ? (
          <View
            invoice={invoice}
            onRefresh={fetchInvoice}
            isHeaderShown={false}
          />
        ) : (
          <div className="w-full h-screen bg-white flex justify-center content-center items-center">
            <FiLoader
              size={28}
              className="fill-purple-600 text-purple-600 animate-spin"
            />
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ViewInvoice;
