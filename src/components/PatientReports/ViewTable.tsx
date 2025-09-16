import React, { Fragment, useEffect, useState } from "react";
import "./ViewTable.css";
import { PatientTypes, ReportAnalysisTypes } from "@/types";
import { formatDate, isNum, isStr, strcmp } from "@/utils/utils";
import Actions from "@/components/PatientReports/Actions";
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
import useSearch from "@/hooks/useSearch";

import DateRangePicker from "@/components/Common/DateRangePicker";
import CustomSelectBox from "@/components/Common/CustomSelectBox";
import ReportViewerDialog from "../SmartViewer/ReportViewerDialog";
import classNames from "classnames";
import { CaretDownIcon, CaretUpIcon, TablePagination } from "../Table";
import { useNavigate } from "react-router-dom";
import { calculateTurnaroundTime, stdDateTimeFormat } from "@/utils/date-time";
import ReportTimer from "@/components/ReportTimer";
import { initialAnalysisValues } from "@/types/ReportAnalysisTypes";
import {
  ResultTypeButton,
  StatusButton,
  UrgencyLevelButton,
} from "@/components/Common/StatusButtons";

interface DataLabelProps {
  label: string;
  value: string | number;
  style?: React.CSSProperties;
}

const DataLabel: React.FC<DataLabelProps> = ({ label, value, style }) => {
  return (
    <div>
      <h3 style={style} className="text-black text-xs font-light">
        {label}
      </h3>
      <div>
        <div className="text-xs text-gray-800 font-bold">{value}</div>
      </div>
    </div>
  );
};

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

const report_result_options = [
  { label: "Select Result", value: "", color: "black" },
  { label: "Normal", value: "Normal", color: "black" },
  { label: "Abnormal", value: "Abnormal", color: "black" },
];

const priority_options = [
  { label: "Select Priority", value: "", color: "black" },
  { label: "Emergency", value: "Emergency", color: "black" },
  { label: "Normal", value: "Normal", color: "black" },
];

const report_status_options = [
  { label: "Select Status", value: "", color: "black" },
  { label: "Completed", value: "Completed", color: "black" },
  { label: "Pending", value: "Pending", color: "black" },
  { label: "In Progress", value: "Inprocess", color: "black" },
];

interface OwnProps {
  list: ReportAnalysisTypes[];
  onPressActionBtn: (params: ReportAnalysisTypes) => void;
  patient: PatientTypes;
}

type Props = OwnProps;

const ViewTable: React.FC<Props> = ({ list, patient, onPressActionBtn }) => {
  const navigate = useNavigate();
  const { query, onSetSearch } = useSearch();
  const [reportAnalysis, setReportAnalysis] =
    React.useState<ReportAnalysisTypes>(initialAnalysisValues);

  const [options, setOptions] = useState({
    result: "",
    modality: "",
    priority: "",
    report_status: "",
    date: { startDate: null, endDate: null },
  });

  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [showPdfViewerModal, setShowPdfViewerModal] = useState(false);

  const actionBtnFunction = (action: string, item: ReportAnalysisTypes) => {
    if (action === "ohif-viewer") {
      handleOpenViewerClick(item);
    }
    if (action === "pdf-viewer") {
      setReportAnalysis(item);
      setShowPdfViewerModal(true);
    }
    if (action === "edit") {
      onPressActionBtn(item);
    }
  };

  const onClose = (action: string) => {
    if (action === "pdf-viewer") {
      setShowPdfViewerModal(false);
    }
  };

  const columns: any = React.useMemo<ColumnDef<ReportAnalysisTypes>[]>(() => [
    {
      accessorKey: "id",
      header: "Sr No",
      cell: (info) => info.row.index + 1,
    },
    {
      accessorKey: "report_title",
      header: "Report Title",
      enableSorting: false,
      cell: (info) => {
        const time = formatDate(info.row.original?.inserted_time);
        const modality = info.row.original?.short_code;
        return isStr(modality)
          ? modality + " Report Date " + time
          : " Report Date " + time;
      },
    },
    {
      accessorKey: "short_code",
      header: "Modality",
      enableSorting: false,
      filterFn: exactMatchFilter,
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: "inserted_time",
      header: "Sent At",
      enableSorting: false,
      filterFn: dateRangeFilter,
      cell: (info) => {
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
      cell: (info) => {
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
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: "assigned_time",
      header: "Assigned At",
      enableSorting: false,
      cell: (info) => {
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
      accessorFn: (row) => row.priority_type,
      accessorKey: "priority_type",
      header: "Urgency Level",
      enableSorting: false,
      filterFn: exactMatchFilter,
      cell: (info) => <UrgencyLevelButton priority={String(info.getValue())} />,
    },
    {
      accessorKey: "report_status",
      header: "Status",
      enableSorting: false,
      filterFn: exactMatchFilter,
      cell: (info) => (
        <StatusButton label={strcmp(info.row.original.report_status)} />
      ),
    },
    {
      accessorKey: "results_type",
      header: "Result",
      enableSorting: false,
      filterFn: exactMatchFilter,
      cell: (info) => (
        <ResultTypeButton label={strcmp(info.row.original.results_type)} />
      ),
    },
    {
      accessorKey: "actions",
      header: "Actions",
      enableSorting: false,
      cell: (info) => (
        <Actions
          item={info.row.original}
          onPressActionBtn={actionBtnFunction}
        />
      ),
    },
  ], []);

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

  const handleOpenViewerClick = (row: ReportAnalysisTypes) => {
    navigate("/patient-report-view/" + row.id, {
      state: {
        analysis: row,
      },
    });
  };

  const onChangeOption = (key: string, text: any) => {
    setOptions({ ...options, ...{ [key]: text } });
  };

  const onChangeDateRange = (value: any) => {
    setOptions({ ...options, ...{ date: value } });
  };

  useEffect(() => {
    table.getHeaderGroups().map((headerGroup) => {
      headerGroup.headers.map((row) => {
        row.column.setFilterValue("");
        if (row.column.id === "results_type") {
          if (
            options.result !== undefined &&
            options.result !== null &&
            options.result !== ""
          ) {
            row.column.setFilterValue(options.result);
          }
        }
        if (row.column.id === "report_status") {
          if (
            options.report_status !== undefined &&
            options.report_status !== null &&
            options.report_status !== ""
          ) {
            row.column.setFilterValue(options.report_status);
          }
        }
        if (row.column.id === "test_type") {
          if (
            options.modality !== undefined &&
            options.modality !== null &&
            options.modality !== ""
          ) {
            row.column.setFilterValue(options.modality);
          }
        }
        if (row.column.id === "priority_type") {
          if (
            options.priority !== undefined &&
            options.priority !== null &&
            options.priority !== ""
          ) {
            row.column.setFilterValue(options.priority);
          }
        }
        if (row.column.id === "inserted_time") {
          if (isStr(options.date.startDate) && isStr(options.date.endDate)) {
            row.column.setFilterValue(options.date);
          }
        }
      });
    });
  }, [options, table]);

  const patient_dob = stdDateTimeFormat(patient?.dob);
  return (
    <Fragment>
      <div className="flex flex-col w-full justify-start items-center gap-3">
        <div className="px-2 py-4 w-full grid grid-cols-1 lg:grid-cols-4 gap-3 flex-wrap bg-white rounded-[12px]">
          <DateRangePicker value={options.date} setValue={onChangeDateRange} />
          <CustomSelectBox
            label="Select Priority"
            options={priority_options}
            setValue={(option) => onChangeOption("priority", option.value)}
            value={options.priority}
          />
          <CustomSelectBox
            label="Report Status"
            options={report_status_options}
            setValue={(option) => onChangeOption("report_status", option.value)}
            value={options.report_status}
          />
          <CustomSelectBox
            label="Select Result"
            options={report_result_options}
            setValue={(option) => onChangeOption("result", option.value)}
            value={options.result}
          />
        </div>

        <div className="px-2 py-4 w-full flex flex-col lg:flex-row justify-between my-2 gap-3 bg-white rounded-[12px]">
          <DataLabel label="Name" value={patient?.patient_name} />
          <DataLabel label="Mobile No" value={patient?.patient_mobile} />
          <DataLabel label="Email" value={patient?.patient_email} />
          <DataLabel label="DOB" value={patient_dob.date} />
          <DataLabel label="Age" value={patient?.age} />
          <DataLabel label="Gender" value={patient?.gender} />
          <DataLabel label="Address" value={patient?.address} />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="table-auto border-collapse w-full">
          <thead className="text-xs border">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={Math.random() + headerGroup.id} className="h-[45px]">
                {headerGroup.headers.map((header) => {
                  return (
                    <th
                      scope="col"
                      key={Math.random() + header.id}
                      className={classNames(
                        "px-2 py-2 bg-white cursor-pointer text-xs",
                        header.column.getCanSort() ? "select-none" : ""
                      )}
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <div className="flex flex-row items-center">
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
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="border">
            {table.getRowModel().rows.map((row) => {
              return (
                <tr key={Math.random() + row.id} className="h-[1.5rem]">
                  {row.getVisibleCells().map((cell) => {
                    return (
                      <td
                        key={Math.random() + cell.id}
                        className="px-2 py-1 text-xs"
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <TablePagination table={table} />
      <ReportViewerDialog
        show={showPdfViewerModal}
        onClose={onClose}
        reportAnalysis={reportAnalysis}
      />
    </Fragment>
  );
};

export default ViewTable;
