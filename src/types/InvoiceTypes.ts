export type InvoiceItemType = {
  invoice_id: number;
  hsn_no: string;
  description: string;
  quantity: string | number;
  amount: string | number;
};

export type TaxItemType = {
  title: string;
  percentage: string | number;
  amount: string | number;
};

export type InvoiceTypes = {
  id: number;
  meta_data: {
    items: InvoiceItemType[];
    place: string;
    taxes: TaxItemType[];
    amount: number;
    client: {
      city: string;
      name: string;
      email: string;
      phone: string;
      state: string;
      gst_no: string;
      address: string;
      pincode: string;
      branch_id: number;
      client_id: number;
    };
    status: string;
    vendor: {
      city: string;
      name: string;
      email: string;
      phone: string;
      state: string;
      address: string;
      pincode: string;
    };
    invoice: number;
    po_date: string;
    due_date: string;
    round_off: number;
    invoice_no: string;
    tax_amount: number;
    amount_text: string;
    tax_percent: number;
    invoice_date: string;
    payment_mode: string;
    total_amount: number;
    total_quantity: number;
    sub_total_amount: number;
  };
  invoice_month: string | null;
  client_id: number;
  branch_id: number;
  invoice_no: string;
  total_amount: number;
  status: string;
  estatus: number;
  inserted_by: number;
  inserted_time: string;
  updated_time: string;
  deleted_at: string | null;
  branch_name: string;
  user_name: string;
};

export const defaultInvoiceValues: InvoiceTypes = {
  id: 0,
  meta_data: {
    items: [],
    place: "",
    taxes: [],
    amount: 0,
    client: {
      city: "",
      name: "",
      email: "",
      phone: "",
      state: "",
      gst_no: "",
      address: "",
      pincode: "",
      branch_id: 0,
      client_id: 0,
    },
    status: "",
    vendor: {
      city: "",
      name: "",
      email: "",
      phone: "",
      state: "",
      address: "",
      pincode: "",
    },
    invoice: 0,
    po_date: "",
    due_date: "",
    round_off: 0,
    invoice_no: "",
    tax_amount: 0,
    amount_text: "",
    tax_percent: 0,
    invoice_date: "",
    payment_mode: "",
    total_amount: 0,
    total_quantity: 0,
    sub_total_amount: 0,
  },
  invoice_month: null,
  client_id: 0,
  branch_id: 0,
  invoice_no: "",
  total_amount: 0,
  status: "",
  estatus: 0,
  inserted_by: 0,
  inserted_time: "",
  updated_time: "",
  deleted_at: null,
  branch_name: "",
  user_name: "",
};
