import React, {useEffect, useState} from "react";
import {
  defaultInvoiceValues,
  InvoiceItemType,
  InvoiceTypes,
} from "@/types/InvoiceTypes";
import sltLogo from "../../assets/images/slt.webp";
import {showErrorToast, showSuccessToast} from "@/utils/notify";
import {isNum, isStr} from "@/utils/utils";
import useRazorpay from "@/hooks/userRazorPay";
import {api} from "@/api/api";
import {stdDateFormat, stdFormattedDate} from "@/utils/date-time";

interface Props {
  isHeaderShown?: boolean;
  invoice: InvoiceTypes;
  onRefresh: () => void;
}

const Billing: React.FC<Props> = ({
  invoice,
  isHeaderShown = true,
  onRefresh,
}) => {
  const {Razorpay} = useRazorpay();

  const [_isLoading, setIsLoading] = useState(false);

  const [bill, setBill] = useState<InvoiceTypes>(defaultInvoiceValues);

  const createOrder = async (value: number) => {
    try {
      const params = {amount: value};
      const headers = {"Content-Type": "application/json"};

      const {status: apiStatus, data: apiData} = await api.post(
        api.endpoints.invoice.create_order,
        JSON.stringify(params),
        headers,
      );
      if (apiStatus === 200) {
        const {statusCode, error, data} = apiData;
        if (statusCode === 200) {
          return data;
        } else {
          showErrorToast(error);
          return false;
        }
      } else {
        showErrorToast("Something went wrong, please try again later");
        return false;
      }
    } catch (e) {
      showErrorToast("Something went wrong, please try again later");
      return false;
    }
  };

  const handlePayment = async () => {
    if (!isNum(bill?.total_amount)) {
      showErrorToast("Invalid amount entered");
      return;
    }
    const order = await createOrder(bill.total_amount);
    if (order === false) {
      return;
    }
    if (!isStr(order?.id)) {
      showErrorToast("Invalid order number");
      return;
    }

    if (!order?.amount) {
      showErrorToast("Invalid order amount");
      return;
    }

    const DESCRIPTION = `${bill?.meta_data?.client?.name}-${bill?.invoice_month} Radiology Service Charges`;

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY,
      amount: order?.amount?.toString(),
      currency: "INR",
      name: "SLT Technocrats Private Limited",
      description: DESCRIPTION,
      order_id: order.id,
      image: "https://smaro.app/assets/Smaro-logo-full%202-BFe3JUnQ.svg",
      handler: async function (response: {
        razorpay_payment_id: string;
        razorpay_order_id: string;
        razorpay_signature: string;
      }) {
        const params = {
          ...response,
          total_amount: order.amount / 100,
          invoice_no: bill?.invoice_no,
        };
        await updatePaymentStatus(params);
      },
      prefill: {
        name: bill?.meta_data?.client?.name,
        email: bill?.meta_data?.client?.email,
        contact: bill?.meta_data?.client?.phone,
      },
      notes: {
        address: "Flat no 202, 2nd Floor, Udaya Royal Crest, KothaGuda, 500084",
      },
      theme: {
        color: "#6e15d5",
      },
    };

    const razorpay = new Razorpay(options);

    razorpay.on("payment.failed", function (response) {
      showErrorToast(
        "Payment failed with reason - \n" + response.error.description,
      );
    });
    razorpay.open();
  };

  const updatePaymentStatus = async (params: any) => {
    if (!isStr(params?.invoice_no)) {
      showErrorToast("Please enter valid branch id");
      return;
    }
    if (!isNum(params?.total_amount)) {
      showErrorToast("Please enter valid amount");
      return;
    }
    try {
      const headers = {"Content-Type": "application/json"};
      setIsLoading(true);
      const {status: apiStatus, data: apiData} = await api.post(
        api.endpoints.invoice.update_payment_status,
        JSON.stringify({
          invoice_no: params?.invoice_no,
          payment_type: "online",
          payment_status: "paid",
        }),
        headers,
      );
      if (apiStatus === 200) {
        const {message, statusCode} = apiData;
        if (statusCode === 200) {
          onRefresh();
          showSuccessToast(message);
        } else {
          showErrorToast(message);
        }
      }
    } catch (e) {
      console.log(e);
      showErrorToast("Something went wrong, please try again");
    }
  };

  useEffect(() => {
    if (isNum(invoice.id)) {
      setBill(invoice);
    }
  }, [invoice]);

  return (
    <main className="p-5 max-w-4xl mx-auto font-sans bg-white">
      {/* Header */}
      {isHeaderShown && (
        <div className="grid grid-cols-1 sm:grid-cols-2 border border-gray-300 rounded-lg shadow-sm bg-white overflow-hidden">
          <div className="flex items-center justify-center p-4 border-b sm:border-r sm:border-b-0 border-gray-300 bg-gray-50">
            <img
              alt="logo"
              className="w-32 h-20 sm:w-40 sm:h-24 object-contain mix-blend-multiply"
              src={sltLogo}
            />
          </div>
          <div className="p-4">
            <p className="text-lg font-semibold text-gray-800">
              SL Technocrats Private Limited
            </p>
            <p className="text-sm text-gray-700">
              Udaya Royal Crest, Plot No 129A, 129B,
            </p>
            <p className="text-sm text-gray-700">
              Kondapur, Hyderabad - 500084
            </p>
          </div>
        </div>
      )}

      {/* Invoice Title */}
      <p className="text-xl font-bold text-center text-gray-800 mt-8 tracking-wide">
        Bill Dated {stdDateFormat(bill?.inserted_time)}
      </p>

      {/* GST and PAN Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-b border-gray-300 mt-4 p-4">
        <div className="text-gray-700 font-medium">
          GSTIN No.: 36ABKCS4575Q1ZC
        </div>
        <div className=" md:text-right text-gray-700 font-medium">
          Pan No.: ABKCS4575Q
        </div>
      </div>

      {/* Client and Invoice Details */}
      <div className="grid grid-cols-1 text-gray-900 sm:grid-cols-2 mt-6 gap-6">
        <div className="p-4 border border-gray-300 rounded-lg bg-gray-50">
          <p className="font-medium text-gray-700">
            <span className="text-gray-900 font-semibold">To:</span> <br />
            {bill?.meta_data?.client.name} <br />
            {bill?.meta_data?.client.address}, {bill?.meta_data?.client.city},{" "}
            {bill?.meta_data?.client.state} - {bill?.meta_data?.client.pincode}{" "}
            <br />
            <span className="text-gray-900 font-semibold">Contact:</span>{" "}
            {bill?.meta_data?.client.phone}
          </p>
        </div>
        <div className="grid grid-rows-6 border border-gray-300 rounded-lg bg-gray-50 p-4">
          <div className="flex justify-between border-b border-gray-200 py-1">
            <span className="text-gray-700 font-medium">Invoice No.</span>
            <span>{bill.invoice_no}</span>
          </div>
          <div className="flex justify-between border-b border-gray-200 py-1">
            <span className="text-gray-700 font-medium">Invoice Month</span>
            <span>{bill.invoice_month}</span>
          </div>
          <div className="flex justify-between border-b border-gray-200 py-1">
            <span className="text-gray-700 font-medium">Invoice Date</span>
            <span>{stdFormattedDate(bill?.meta_data?.invoice_date)}</span>
          </div>
          <div className="flex justify-between border-b border-gray-200 py-1">
            <span className="text-gray-700 font-medium">P.O. Date</span>
            <span>{stdFormattedDate(bill?.meta_data?.po_date)}</span>
          </div>
          <div className="flex justify-between border-b border-gray-200 py-1">
            <span className="text-gray-700 font-medium">Due Date</span>
            <span>{stdFormattedDate(bill?.meta_data?.due_date)}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-gray-700 font-medium">Place of Supply</span>
            <span>{bill?.meta_data?.place}</span>
          </div>
        </div>
      </div>

      {/* Item Table */}
      <div className="overflow-x-auto mt-6">
        <table className="min-w-full border border-collapse border-gray-300 text-gray-700 text-sm">
          <thead>
            <tr className="bg-gray-100 text-gray-800">
              <th className="p-3 border border-gray-300 font-semibold">Sr.</th>
              <th className="p-3 border border-gray-300 font-semibold">HSN</th>
              <th className="p-3 border border-gray-300 font-semibold">
                Description
              </th>
              <th className="p-3 border border-gray-300 font-semibold">Qty</th>
              <th className="p-3 border border-gray-300 font-semibold">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {bill?.meta_data?.items.map(
              (item: InvoiceItemType, index: number) => (
                <tr key={index} className="text-center hover:bg-gray-50">
                  <td className="p-3 border border-gray-300">{index + 1}</td>
                  <td className="p-3 border border-gray-300">{item.hsn_no}</td>
                  <td className="p-3 border border-gray-300">
                    {item.description}
                  </td>
                  <td className="p-3 border border-gray-300">
                    {item.quantity}
                  </td>
                  <td className="p-3 border border-gray-300">
                    ₹ {item.amount}{" "}
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>

      {/* Amount Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 border border-gray-300 mt-6 bg-gray-50 rounded-lg">
        <div className="flex items-center p-4">
          <p className="text-gray-900 font-semibold">Amount in words:</p>
          <p className="ml-2 text-gray-900">{bill?.meta_data?.amount_text}</p>
        </div>
        <div className="p-4">
          <div className="flex justify-between py-1 border-b border-gray-200">
            <span className="font-medium text-gray-700">Round Off</span>
            <span className="text-gray-900 font-bold">
              {Number(bill?.meta_data?.round_off).toFixed()}{" "}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="font-semibold text-gray-900">Final Amount</span>
            <span className="text-gray-900 font-bold">
              {" "}
              ₹ {Number(bill.total_amount).toFixed()}
            </span>
          </div>
        </div>
      </div>

      {/* Tax and Declaration Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 border border-gray-300 mt-6 bg-gray-50 rounded-lg">
        <div className="p-4">
          <p className="text-center text-gray-700 text-sm">
            We declare that this invoice shows the actual price of the goods
            described and that all particulars are true and correct.
          </p>
        </div>
        <div className="p-4">
          {bill?.meta_data?.taxes.map((tax, index) => (
            <div
              key={index}
              className="flex justify-between py-1 border-b last:border-b-0 border-gray-200">
              <div className="flex items-center space-x-2">
                <span className="text-gray-900 font-medium">{tax.title}</span>
                <span className="text-gray-900">({tax.percentage}%)</span>
              </div>
              <span className="text-right font-medium text-gray-900">
                {" "}
                ₹ {tax.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-center mt-8">
        {bill?.status === "paid" ? (
          <button className="w-full px-6 py-3 bg-green-600 text-white font-semibold rounded-lg">
            PAID AMOUNT - ₹{Number(bill?.total_amount)?.toFixed(2)}
          </button>
        ) : (
          <button
            onClick={() => handlePayment()}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50">
            Make a Payment
          </button>
        )}
      </div>
    </main>
  );
};

export default Billing;
