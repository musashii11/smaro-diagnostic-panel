import React, {Fragment, useEffect, useState} from "react";
import {InvoiceTypes} from "@/types/InvoiceTypes";
import {
  ColumnDef,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  PaginationState,
  useReactTable,
} from "@tanstack/react-table";
import useSearch from "@/hooks/useSearch";
import {dateRangeFilter, exactMatchFilter, fuzzyFilter} from "@/utils/filters";
import CustomTable from "@/components/Table/CustomTable";
import CustomSelectBox from "@/components/Common/CustomSelectBox";
import DateRangePicker from "@/components/Common/DateRangePicker";
import {stdDateFormat} from "@/utils/date-time";

const payment_status_options = [
  {label: "Status", value: "", color: "black", id: 0},
  {label: "Paid", value: "paid", color: "black", id: 0},
  {label: "Un-Paid", value: "unpaid", color: "black", id: 0},
];

interface OwnProps {
  list: InvoiceTypes[];
  onPressActionBtn: (action: string, item: any) => void;
}

type Props = OwnProps;

const TableView: React.FC<Props> = ({list, onPressActionBtn}) => {
  const {query, onSetSearch} = useSearch();
  const [options, setOptions] = useState({
    status: "",
    estatus: "",
    date: {
      startDate: null,
      endDate: null,
    },
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const onChangeOption = (key: string, text: any) => {
    setOptions({...options, ...{[key]: text}});
  };
  const onChangeDateRange = (value: any) => {
    setOptions({...options, ...{date: value}});
  };

  const columns: any = React.useMemo<ColumnDef<InvoiceTypes>[]>(
    () => [
      {
        accessorKey: "id",
        header: "#",
        cell: info => info.row.index + 1,
      },
      {
        accessorKey: "branch_name",
        header: "Branch",
        enableSorting: false,
        cell: info => info.getValue(),
      },
      {
        accessorKey: "invoice_no",
        header: "Invoice Number",
        enableSorting: false,
        cell: info => info.getValue(),
      },
      {
        accessorKey: "invoice_month",
        header: "Invoice Month",
        enableSorting: false,
        cell: info => info.getValue(),
      },
      {
        accessorKey: "total_amount",
        header: "Total Amount",
        enableSorting: false,
        cell: info => info.getValue(),
      },
      {
        accessorKey: "status",
        header: "Payment Status",
        filterFn: exactMatchFilter,
        enableSorting: false,
        cell: info => {
          return info.row.original.status?.toUpperCase();
        },
      },
      {
        accessorKey: "inserted_time",
        header: "Invoice Date",
        enableSorting: false,
        filterFn: dateRangeFilter,
        cell: info => {
          return stdDateFormat(info.row.original.inserted_time);
        },
      },
      {
        accessorKey: "actions",
        header: "Actions",
        enableSorting: false,
        cell: info => (
          <button
            className="p-1.5 bg-green-700 text-center text-white rounded"
            onClick={() => onPressActionBtn("view", info.row.original)}>
            View
          </button>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data: list,
    columns: columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    state: {
      pagination: pagination,
      globalFilter: query,
    },
    filterFns: {
      fuzzy: fuzzyFilter,
      exactMatchFilter: exactMatchFilter,
      dateRangeFilter: dateRangeFilter,
    },
    onGlobalFilterChange: onSetSearch,
    globalFilterFn: fuzzyFilter,
  });

  useEffect(() => {
    table.getHeaderGroups().map(headerGroup => {
      headerGroup.headers.map(row => {
        row.column.setFilterValue("");

        if (row.column.id === "status") {
          if (
            options.status !== undefined &&
            options.status !== null &&
            options.status !== ""
          ) {
            row.column.setFilterValue(options.status);
          }
        }
        if (row.column.id === "inserted_time") {
          if (options.date.startDate && options.date.endDate) {
            row.column.setFilterValue(options.date);
          }
        }
      });
    });
  }, [table, options]);

  return (
    <Fragment>
      <div className="w-full px-2 lg:px-[30px] pt-1">
        <div
          style={{boxShadow: "0px 1px 4px 0px rgba(0, 0, 0, 0.10)"}}
          className="px-2 h-full py-4 w-full grid grid-cols-1 lg:grid-cols-4 items-center pl-[20px] gap-6 flex-wrap bg-white rounded-[12px]">
          <DateRangePicker value={options.date} setValue={onChangeDateRange} />
          <CustomSelectBox
            label="Status"
            value={options.status}
            setValue={option => onChangeOption("status", option.value)}
            options={payment_status_options}
          />
        </div>
      </div>
      <div className="my-2">
        <CustomTable table={table} />
      </div>
    </Fragment>
  );
};

export default TableView;
