import React, {
  Fragment,
  useMemo,
} from "react";
import "./TableView.css";
import { ReportAnalysisTypes } from "@/types";
import { isNum, isStr, strcmp } from "@/utils/utils";

import {
  ColumnDef,
  FilterFn,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  PaginationState, Updater,
  useReactTable,
} from "@tanstack/react-table";
import { rankItem } from "@tanstack/match-sorter-utils";
import { InputEvent } from "@/types";

import DateRangePicker from "@/components/Common/DateRangePicker";
import CustomSelectBox from "@/components/Common/CustomSelectBox";

import classNames from "classnames";
import { CaretDownIcon, CaretUpIcon, TablePagination } from "../Table";
import { calculateTurnaroundTime, stdDateTimeFormat } from "@/utils/date-time";
import { CiSearch } from "react-icons/ci";

import ReportTimer from "@/components/ReportTimer";
import ActionButton from "../Common/ActionButton";
import {
  StatusButton,
  UrgencyLevelButton,
} from "@/components/Common/StatusButtons";
import Actions from "@/components/Home/Actions";
import useReport from "@/hooks/useReport";
import useDispatchAction from "@/hooks/useDispatchAction";
import { setFilterState } from "@/store/reducers/report.slice";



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

const urgency_options = [
  { label: "Select Priority", value: "", color: "black" },
  { label: "Emergency", value: "Emergency", color: "black" },
  { label: "Normal", value: "Normal", color: "black" },
];

const status_options = [
  { label: "Select Status", value: "", color: "black" },
  { label: "In Progress", value: "Inprocess", color: "black" },
  { label: "Pending", value: "Pending", color: "black" },
  { label: "Completed", value: "Completed", color: "black" },
];



const TableView: React.FC = () => {
  const dispatch = useDispatchAction();
  const { loading, filters, reports, onPressActionBtn, fetchReports } = useReport();

  const setPagination = (value: any) => {
    dispatch(setFilterState({ ...filters, ...{ pagination: value } }));
  };

  const columns: any = useMemo<ColumnDef<ReportAnalysisTypes>[]>(
    () => [
      {
        accessorKey: "id",
        header: "#",
        cell: info => {
          const rowIndex = info.row.index;
          const pageIndex = filters.pagination.pageIndex;
          const pageSize = filters.pagination.pageSize;
          return pageIndex * pageSize + rowIndex + 1;
        }
      },
      {
        accessorKey: "patient_name",
        header: "PATIENT",
        enableSorting: false,
        cell: info => {
          const age = isStr(info.row.original?.age)
            ? info.row.original?.age
            : "";
          const gender = info.row.original.gender;
          const separator = isStr(age) && isStr(gender) ? "|" : "";
          const _g_class =
            strcmp(info.row.original.gender) === "male"
              ? "text-blue-700"
              : "text-pink-700";
          return (
            <Fragment>
              <p className="font-normal capitalize">
                {info.row.original.patient_name}
              </p>
              <p className={classNames("text-xs", _g_class)}>
                {gender} {separator} {age}
              </p>
            </Fragment>
          );
        },
      },
      {
        accessorKey: "PatientID",
        header: "Patient Id",
        enableSorting: false,
        cell: info => info.getValue(),
      },
      {
        accessorKey: "short_code",
        header: "TEST",
        filterFn: exactMatchFilter,
        cell: info => (
          <Fragment>
            <p>{info.row.original.test_type}</p>
            <p className="text-xs text-blue-700">
              {info.row.original.modality}
            </p>
          </Fragment>
        ),
      },
      {
        accessorKey: "inserted_time",
        header: "Sent At",
        enableSorting: false,
        filterFn: dateRangeFilter,
        cell: info => {
          const datetime = stdDateTimeFormat(info.row.original.inserted_time);
          return (
            <Fragment>
              <p>{datetime.date}</p>
              <p className="text-xs text-[#54595E]">{datetime.time}</p>
            </Fragment>
          );
        },
      },
      {
        accessorKey: "updated_time",
        header: "Response Time",
        enableSorting: false,
        enableColumnFilter: false,
        cell: info => {
          if (info.row.original.estatus === 0) {
            return "";
          }
          const inserted_time = info.row.original.inserted_time;
          const updated_time = info.row.original.updated_time;
          if (strcmp(info.row.original.report_status) === "completed") {
            return calculateTurnaroundTime(inserted_time, updated_time);
          }
          return <ReportTimer insertedTime={inserted_time} />;
        },
      },
      {
        accessorKey: "radiologist_name",
        header: "Assigned To",
        enableSorting: false,
        cell: info => info.getValue(),
      },
      {
        accessorKey: "assigned_time",
        header: "Assigned At",
        enableSorting: false,
        cell: info => {
          const timestamp = info.row.original.assigned_time;
          const radiologist_id = info.row.original?.radiologist_id;
          if (!isNum(radiologist_id)) {
            return "";
          }
          if (timestamp === undefined || timestamp === null) {
            return "";
          }
          const date = stdDateTimeFormat(timestamp);
          return (
            <Fragment>
              <p className="font-normal capitalize">{date.date}</p>
              <p className="text-xs text-blue-700">{date.time}</p>
            </Fragment>
          );
        },
      },
      {
        accessorFn: row => row.priority_type,
        accessorKey: "priority_type",
        header: "Urgency Level",
        enableSorting: false,
        filterFn: exactMatchFilter,
        cell: info => <UrgencyLevelButton priority={String(info.getValue())} />,
      },
      {
        accessorKey: "report_status",
        header: "Status",
        enableSorting: false,
        filterFn: exactMatchFilter,
        cell: info => (
          <StatusButton label={(info.row.original?.modality === "X-RAY" || info.row.original.approved === 1 || info.row.original.modality === null) ? strcmp(info.row.original.report_status) : "pending"} />
        ),
      },
      {
        accessorKey: "actions",
        header: "Actions",
        enableSorting: false,
        cell: info => (
          <Actions
            isParent={true}
            item={info.row.original}
            onPressActionBtn={onPressActionBtn}
          />
        ),
      },
    ],
    [filters.pagination],
  );


  const table = useReactTable({
    data: reports.rows || [],
    columns: columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: true,
    onPaginationChange: (_pagination: Updater<PaginationState>) => {
      setPagination(
        typeof _pagination === "function"
          ? _pagination(filters.pagination)
          : _pagination,
      );
    },
    rowCount: reports.total,
    state: {
      pagination: filters.pagination,
    },
    filterFns: {
      fuzzy: fuzzyFilter,
    },
    globalFilterFn: fuzzyFilter,
  });

  const onChangeOption = (key: string, text: any) => {
    dispatch(setFilterState({ ...filters, ...{ [key]: text } }));
  };

  const onChangeDateRange = (value: any) => {
    value = {
      startDate: value.startDate?.toString(),
      endDate: value.endDate?.toString(),
    };
    dispatch(setFilterState({ ...filters, ...{ date: value } }));
  };

  return (
    <Fragment>
      <div className="w-full">
        <div className="px-2 h-full py-4 w-full relative grid grid-cols-1 lg:grid-cols-3 justify-start  gap-3 bg-white rounded-[12px]">
          <div className="flex gap-x-2 items-center w-full  border px-4 border-gray-300 py-1 h-full rounded-[4px] focus-within:border-blue-500 focus-within:border-2 ">
            <CiSearch size={23} className="text-gray-800" />
            <input
              type="text"
              placeholder="Search here ..."
              className="bg-white w-full text-[16px] font-normal h-full placeholder:text-gray-800 outline-none"
              onChange={(e: InputEvent) =>
                onChangeOption("search", e.target.value)
              }
            />
          </div>
          <ActionButton
            text="Add New Patient"
            isLoading={false}
            onClick={() => onPressActionBtn("show-create-report-modal", null)}
          />
          <ActionButton
            text="Refresh"
            isLoading={loading}
            onClick={() => fetchReports(filters, true)}
          />
        </div>
        <div className="px-2 h-full py-4 w-full relative grid grid-cols-1 lg:grid-cols-3 justify-start gap-x-3 gap-y-3 flex-wrap bg-white rounded-[12px]">
          <DateRangePicker value={filters.date} setValue={onChangeDateRange} />
          <CustomSelectBox
            label="Select Priority"
            options={urgency_options}
            setValue={option => onChangeOption("priority", option.value)}
            value={filters.priority}
          />
          <CustomSelectBox
            label="Select Status"
            options={status_options}
            setValue={option => onChangeOption("report_status", option.value)}
            value={filters.report_status}
          />
        </div>
      </div>
      <table className="table-auto border-collapse">
        <thead className="text-xs border">
          {table.getHeaderGroups().map((headerGroup, index) => (
            <tr key={headerGroup.id + index} className="xs-table-row">
              {headerGroup.headers.map((header, hIndex) => (
                <th
                  key={header.id + hIndex}
                  className={classNames(
                    "px-1 text-xs bg-white cursor-pointer",
                    header.column.getCanSort() ? "select-none" : "",
                  )}
                  onClick={header.column.getToggleSortingHandler()}>
                  <div className="flex flex-row items-center text-xs">
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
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
          {table.getRowModel().rows.map((row, rIndex) => (
            <tr key={row.id + rIndex} className="h-[1.5rem] relative">
              {row.getVisibleCells().map((cell, cIndex) => (
                <td key={cell.id + cIndex} className="px-1 text-xs">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <TablePagination table={table} />
    </Fragment>
  );
};

export default TableView;
