import React, {Fragment, useEffect, useMemo, useRef, useState} from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
  Transition,
} from "@headlessui/react";
import closeIcon from "@/assets/svg/x-mark.svg";
import {ReportAnalysisTypes} from "@/types";
import {isNum, isStr, strcmp} from "@/utils/utils";
import {api} from "@/api/api";
import {showErrorToast} from "@/utils/notify";
import Actions from "@/components/Home/Actions";
import {calculateTurnaroundTime, stdDateTimeFormat} from "@/utils/date-time";
import ReportTimer from "@/components/ReportTimer";
import {
  ColumnDef,
  FilterFn,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import {rankItem} from "@tanstack/match-sorter-utils";

import classNames from "classnames";
import {CaretDownIcon, CaretUpIcon} from "../Table";
import {
  ResultTypeButton,
  StatusButton,
  UrgencyLevelButton,
} from "@/components/Common/StatusButtons";
import MergeReportData from "../MergeReportData/MergeReportData";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import useReport from "@/hooks/useReport";

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);
  addMeta({itemRank});
  return itemRank.passed;
};

const exactMatchFilter = (row: any, id: any, filterValue: any) => {
  return row.original[id] === filterValue;
};

const dateRangeFilter = (row: any, id: any, filterValue: any) => {
  const {startDate, endDate} = filterValue;
  const date = new Date(row.original[id]).getTime();
  const start_date = new Date(startDate).getTime();
  const end_date = new Date(endDate).getTime();
  return start_date <= date && date <= end_date;
};

interface OwnProps {
  show: boolean;
  report: ReportAnalysisTypes;
  onClose: (
    action: "view" | "report-viewer" | "pdf-viewer" | "show-multi-modal",
  ) => void;
  onActionBtnPress: (action: any, params: any) => void;
}

type Props = OwnProps;

const MultipleReportsModal: React.FC<Props> = ({
  show,
  report,
  onActionBtnPress,
  onClose,
}) => {
  const cancelButtonRef = useRef(null);
  const {multiple_reports,fetchMultipleReports} = useReport();
  const [selectedValues, setSelectedValues] = useState<Set<number>>(new Set());
  const [pdfData,setPdfData] = useState<string>();
  const [docxData,setDocxData] = useState<string>();
  const [loading,setLoading] = useState(false);
  const [patientName,setPatientName] = useState<string>("");


  const handleCheckboxChange = (value: number) => {
    setPdfData(undefined)
    setDocxData(undefined)
    setSelectedValues(prevSet => {
      const newSet = new Set(prevSet);
      if (newSet.has(value)) {
        newSet.delete(value);
      } else {
        newSet.add(value);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    setPdfData(undefined)
    setDocxData(undefined)
    if (selectedValues.size === multiple_reports.length) {
      setSelectedValues(new Set());
    } else {
      const allIds = new Set(multiple_reports.map((report:ReportAnalysisTypes) => report.patient_report_id));
      setSelectedValues(allIds);
    }
  };

  const columns: any = useMemo<ColumnDef<ReportAnalysisTypes>[]>(
    () => [
      {
        accessorKey: "select",
        enableSorting: false,
        header: ()=> (
          <div className="flex items-center gap-x-2">
            <p>Select</p>
            <input
            type="checkbox"
            checked={selectedValues.size > 0 && selectedValues.size === multiple_reports.length}
            onChange={handleSelectAll}
            />
          </div>
        ),
        cell: info => (
          <input
            type="checkbox"
            checked={selectedValues.has(info.row.original.patient_report_id)}
            onChange={() =>
              handleCheckboxChange(info.row.original.patient_report_id)
            }
          />
        ),
      },
      {
        accessorKey: "id",
        header: "#",
        cell: info => info.row.index + 1,
      },
      {
        accessorKey: "patient_name",
        header: "Patient",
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
        accessorKey: "test_type",
        header: "Test",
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
        header: "Created At",
        enableSorting: false,
        filterFn: dateRangeFilter,
        cell: info => {
          const date = stdDateTimeFormat(info.row.original.inserted_time);
          return (
            <Fragment>
              <p>{date.date}</p>
              <p className="text-xs text-gray-600">{date.time}</p>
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
          return <ReportTimer insertedTime={String(inserted_time)} />;
        },
      },
      {
        accessorKey: "priority_type",
        header: "Priority Type",
        filterFn: exactMatchFilter,
        cell: info => (
          <UrgencyLevelButton priority={info.row.original.priority_type} />
        ),
      },
      {
        accessorKey: "results_type",
        header: "Result Type",
        filterFn: exactMatchFilter,
        cell: info => (
          <ResultTypeButton label={info.row.original.results_type} />
        ),
      },
      {
        accessorKey: "report_status",
        header: "Report Status",
        filterFn: exactMatchFilter,
        cell: info => <StatusButton label={info.row.original.report_status} />,
      },
      {
        accessorKey: "id",
        header: "Actions",
        enableSorting: false,
        cell: info => (
          <Fragment>
            <div className="flex text-center items-center justify-left gap-x-2">
              <Actions
                item={info.row.original}
                onPressActionBtn={onActionBtnPress}
              />
            </div>
          </Fragment>
        ),
      },
    ],
    [onActionBtnPress, selectedValues],
  );

  const table = useReactTable({
    data: multiple_reports,
    columns: columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    filterFns: {
      fuzzy: fuzzyFilter,
      exactMatchFilter: exactMatchFilter,
      dateRangeFilter: dateRangeFilter,
    },
    globalFilterFn: fuzzyFilter,
  });



  const mergeReports = async (payload : number[],isHeader : "header" | "no-header") => {
    setLoading(true)
    try {
      const {data : apiData, status: apiStatus} = await api.post(api.endpoints.report.mergeReport,{reportIds:payload,header:isHeader})
      const {data} = apiData
      if(apiStatus === 200){
        setPdfData(data.pdfBuffer)
        setDocxData(data.docxBuffer)
        setPatientName(data.patientData.name)
        setLoading(false)
      }
    } catch (error) {
        showErrorToast("Something went wrong !")
    }
  }

  useEffect(() => {
    if (show && isNum(report?.id)) {
      void (async () => {
        await fetchMultipleReports(report.id);
      })();
    }
  }, []);


  

  return (
    <Transition show={show} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-10 max-w-2xl mx-auto w-full lg:w-11/12 xl:w-8/12"
        initialFocus={cancelButtonRef}
        onClose={() => onClose("show-multi-modal")}>
        <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        <div className="fixed  inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full align-middle justify-center  text-center lg:items-center lg:p-0">
            <DialogPanel className="relative flex flex-col self-center transform rounded bg-white text-left shadow-xl transition-all lg:my-8 w-full h-fit max-w-[98%] lg:max-w-[80%]  xl:max-w-[60%]">
              <div className="h-[10%] w-full  flex justify-center content-center bg-white rounded-t p-1 border-b-2">
                <div className="flex justify-between content-center items-center w-full">
                  <DialogTitle className="text-base font-semibold leading-6 text-gray-900">
                    View Multiple Reports
                  </DialogTitle>
                  <img
                    className="text-blue-500 w-6 cursor-pointer"
                    src={closeIcon}
                    onClick={() => onClose("show-multi-modal")}
                    alt="Close"
                  />
                </div>
              </div>
              <div className="w-full h-[75%] overflow-x-auto">
                <table className="table-auto border-collapse w-full text-sm">
                  <thead className="text-xs font-bold border">
                    {table.getHeaderGroups().map((headerGroup, index) => (
                      <tr key={headerGroup.id + index}>
                        {headerGroup.headers.map((header, hIndex) => {
                          return (
                            <th
                              key={header.id + hIndex}
                              className={classNames(
                                "px-1 text-xs bg-white cursor-pointer",
                                header.column.getCanSort() ? "select-none" : "",
                              )}
                              onClick={header.column.getToggleSortingHandler()}>
                              <div className="flex items-center justify-between">
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext(),
                                )}
                                {{
                                  asc: <CaretUpIcon />,
                                  desc: <CaretDownIcon />,
                                }[header.column.getIsSorted() as string] ??
                                  null}
                              </div>
                            </th>
                          );
                        })}
                      </tr>
                    ))}
                  </thead>
                  <tbody className="border">
                    {table.getRowModel().rows.map((row, rIndex) => (
                      <tr key={row.id + rIndex} className="h-[1.5rem]">
                        {row.getVisibleCells().map(cell => (
                          <td key={cell.id} className="px-1 text-xs">
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="h-[15%] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center p-1">
                {selectedValues.size > 1 &&
                  (pdfData && docxData ? (
                    <MergeReportData
                      patientName={patientName}
                      pdfData={pdfData}
                      docxData={docxData}
                    />
                  ) : loading ?  <AiOutlineLoading3Quarters size={20} className="mr-5 fill-purple-500 stroke-purple-500 text-purple-500 animate-spin" /> : (
                    <Fragment>
                      <div
                        onClick={async () => {
                          await mergeReports(Array.from(selectedValues), "header");
                        }}
                        className="text-white min-w-max border bg-green-700 p-2 text-xs cursor-pointer rounded">
                        Pdf with header
                      </div>
                      <div
                        onClick={async () => {
                          await mergeReports(Array.from(selectedValues), "no-header");
                        }}
                        className="text-white min-w-max border bg-green-700 p-2 text-xs cursor-pointer rounded">
                        Pdf with No header
                      </div>
                    </Fragment>
                  ))}
                <button
                  onClick={() => onClose("show-multi-modal")}
                  className="text-white min-w-max bg-red-600 cursor-pointer rounded text-xs p-2">
                  Cancel
                </button>
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default MultipleReportsModal;
