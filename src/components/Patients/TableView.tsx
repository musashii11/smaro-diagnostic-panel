import React, { Fragment, useEffect, useMemo, useState } from "react";
import "./TableView.css";
import DateRangePicker from "@/components/Common/DateRangePicker";
import CustomSelectBox from "@/components/Common/CustomSelectBox";
import useSearch from "@/hooks/useSearch";
import { PatientTypes } from "@/types";
import {
  ColumnDef,
  FilterFn,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  PaginationState,
  useReactTable,
} from "@tanstack/react-table";
import { rankItem } from "@tanstack/match-sorter-utils";
import Actions from "./Actions";
import StatusLabel from "./StatusLabel";
import { formatTitle, isStr } from "@/utils/utils";
import { CaretDownIcon, CaretUpIcon, TablePagination } from "../Table";
import classNames from "classnames";
import { useNavigate } from "react-router-dom";
import { stdDateTimeFormat } from "@/utils/date-time";
import SearchBar from "@/components/Common/SearchBar";

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);
  addMeta({ itemRank });
  return itemRank.passed;
};

const exactMatchFilter = (row: any, id: any, filterValue: any) => {
  return row.original[id] === filterValue;
};

const dateRangeFilter = (row: any, id: any, filterValue: any) => {
  const { startDate, endDate } = filterValue;
  const date = new Date(row.original[id]).getTime();
  const start_date = new Date(startDate).getTime();
  const end_date = new Date(endDate).getTime();
  return start_date <= date && date <= end_date;
};
 type optionsType = {
    status: string;
    date: {
      startDate: null;
      endDate: null;
    };
    search: string;
  };

interface Props {
  list: PatientTypes[];
  fetchPatientList: (options? : optionsType) => Promise<void>;
  onActionBtnPress: (action: string, item?: PatientTypes) => void;
  options: {
    status: string;
    search : string;
    date: {
      startDate: null;
      endDate: null;
    }}
    setOptions: React.Dispatch<
      React.SetStateAction<{
        status: string;
        date: {
          startDate: null;
          endDate: null;
        };
        search : string
      }>
    >;
  };

const status_options = [
  { label: "Select Status", value: "", color: "black" },
  { label: "Active", value: 1, color: "black" },
  { label: "In-Active", value: 0, color: "black" },
];

const ViewButton = ({
  item,
  onPress,
}: {
  item: PatientTypes;
  onPress: (params: PatientTypes, action: string) => void;
}) => {
  return (
    <button
      onClick={() =>
        onPress(
          item,
          item.total_report_count ? "view-report" : "create-new-report"
        )
      }
      className="h-8 w-[6rem] px-1 text-xs rounded-md bg-violet-600 text-white capitalize"
      type="button"
    >
      {item.total_report_count ? "View Report" : "Create Report"}
    </button>
  );
};

const TableView: React.FC<Props> = ({ list, onActionBtnPress,options,setOptions}) => {
  const navigate = useNavigate();
  const { query, onSetSearch } = useSearch();

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const goToReports = (patient: PatientTypes, action: string) => {
    navigate("/patient-reports/" + patient.id, {
      state: { patient: patient, action: action },
    });
  };

  const columns: any = useMemo<ColumnDef<PatientTypes>[]>(
    () => [
      { accessorKey: "id", header: "#", cell: (info) => info.row.index + 1 },
      {
        accessorKey: "patient_name",
        header: "Name",
        enableSorting: false,
        cell: (info) => (
          <a
            className="text-blue-900 font-bold cursor-pointer"
            onClick={() => goToReports(info.row.original, "view-report")}
          >
            {formatTitle(info.row.original.patient_name)}
          </a>
        ),
      },
      {
        accessorKey: "gender",
        header: "Gender",
        enableSorting: false,
        cell: (info) => info.getValue(),
      },
      {
        accessorKey: "age",
        header: "Age",
        enableSorting: false,
        cell: (info) => info.getValue(),
      },
      {
        accessorKey: "patient_mobile",
        header: "Contact",
        enableSorting: false,
        cell: (info) => (
          <>
            <p>{info.row.original.patient_mobile}</p>
            <p className="text-xs text-[#54595E]">
              {info.row.original.patient_email}
            </p>
          </>
        ),
      },
      {
        accessorKey: "inserted_time",
        header: "Created At",
        enableSorting: false,
        filterFn: dateRangeFilter,
        cell: (info) => {
          const datetime = stdDateTimeFormat(info.row.original.inserted_time);
          return (
            <>
              <p>{datetime.date}</p>
              <p className="text-xs text-[#54595E]">{datetime.time}</p>
            </>
          );
        },
      },
      {
        accessorKey: "estatus",
        header: "Status",
        filterFn: exactMatchFilter,
        enableSorting: false,
        cell: (info) => <StatusLabel status={info.row.original.estatus} />,
      },
      {
        accessorKey: "total_report_count",
        header: "Report",
        enableSorting: false,
        filterFn: exactMatchFilter,
        cell: (info) => (
          <ViewButton item={info.row.original} onPress={goToReports} />
        ),
      },
      {
        accessorKey: "actions",
        header: "Actions",
        enableSorting: false,
        cell: (info) => (
          <Actions
            item={info.row.original}
            onPressActionBtn={onActionBtnPress}
          />
        ),
      },
    ],
    []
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

  const onChangeOption = (key: string, value: any) => {
    setOptions((prevOptions) => ({ ...prevOptions, [key]: value }));
  };

  const onChangeDateRange = (value: any) => {
    setOptions((prevOptions) => ({ ...prevOptions, date: value }));
  };

  useEffect(() => {
    table.getHeaderGroups().forEach((headerGroup) => {
      headerGroup.headers.forEach((header) => {
        header.column.setFilterValue("");
        if (header.column.id === "estatus") {
          header.column.setFilterValue(options.status ?? "");
        }

        if (
          header.column.id === "inserted_time" &&
          isStr(options.date.startDate) &&
          isStr(options.date.endDate)
        ) {
          header.column.setFilterValue(options.date);
        }
      });
    });
  }, [options, table]);

  return (
    <Fragment>
      <div className="flex w-full justify-between flex-wrap lg:flex-nowrap  items-center px-5 gap-6">
        <div
          style={{ boxShadow: "0px 1px 4px 0px rgba(0, 0, 0, 0.10)" }}
          className="p-2 h-full py-4 w-full space-y-4 lg:space-y-0 lg:grid  lg:grid-cols-4  items-start pl-[10px] gap-1 flex-wrap bg-white rounded-[12px] "
        >
          <SearchBar onChange={(value) => setOptions(prev => ({ ...prev, search: value }))} placeholder="Search Patients" />
          <DateRangePicker value={options.date} setValue={onChangeDateRange} />
          <CustomSelectBox
            label="Status"
            options={status_options}
            setValue={(option) => onChangeOption("status", option.value)}
            value={options.status}
          />
        </div>
        <button
          onClick={() => onActionBtnPress("add", undefined)}
          className="text-base font-semibold w-full leading-[18px] lg:w-min h-min px-[1.5rem] py-4 min-w-max text-white rounded-[6px] bg-[#0D6EFD]"
        >
          Add New Patient
        </button>
      </div>
      <div className=" mt-3 w-full px-5">
        <table className="table-auto border-collapse">
          <thead className="text-xs border">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="xs-table-row">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={classNames(
                      "px-1 text-xs bg-white cursor-pointer",
                      header.column.getCanSort() ? "select-none" : ""
                    )}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="flex flex-row items-center text-xs">
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                      {{
                        asc: <CaretUpIcon />,
                        desc: <CaretDownIcon />,
                      }[header.column.getIsSorted() as string] ?? null}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="border">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="h-[1.5rem] relative">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-1 text-xs">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <TablePagination table={table} />
      </div>
    </Fragment>
  );
};
export default TableView;
