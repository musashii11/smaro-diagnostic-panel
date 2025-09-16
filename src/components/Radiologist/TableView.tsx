import React, {Fragment, useEffect, useState} from "react";
import "./TableView.css";
import {RadiologistTypes} from "@/types";
import useSearch from "@/hooks/useSearch";
import {
  ColumnDef,
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  FilterFn,
  flexRender,
  PaginationState,
} from "@tanstack/react-table";
import {rankItem} from "@tanstack/match-sorter-utils";
import CustomSelectBox from "../Common/CustomSelectBox";
import DateRangePicker from "../Common/DateRangePicker";
import {
  CaretUpIcon,
  CaretDownIcon,
  TablePagination,
} from "../Table";

import classNames from "classnames";
import Actions from "./Actions";
import {FormikValues} from "formik";
import {stdDateTimeFormat} from "@/utils/dateTime";

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  // Rank the item
  const itemRank = rankItem(row.getValue(columnId), value);
  // Store the itemRank info
  addMeta({itemRank});
  // Return if the item should be filtered in/out
  return itemRank.passed;
};

const exactMatchFilter = (row: any, id: any, filterValue: any) => {
  return row.original[id] === filterValue;
};

const dateRangeFilter = (row: any, id: any, filterValue: any) => {
  const {startDate, endDate} = filterValue;
  const start_date = new Date(
    new Date(startDate).setHours(0, 0, 0, 0),
  ).getTime();
  // Set end of the day for endDate
  const end_date = new Date(
    new Date(endDate).setHours(23, 59, 59, 999),
  ).getTime();
  const date = new Date(row.original[id]).getTime();
  return start_date <= date && date <= end_date;
};

const StatusLabel = ({label, color}: {label: string; color: string}) => {
  return (
    <p
      style={{backgroundColor: color}}
      className="w-[75px] h-[26px] text-xs font-semibold p-2 flex items-center justify-center rounded-[12px]">
      {label}
    </p>
  );
};

interface OwnProps {
  radiologists: RadiologistTypes[];
  radiologist: RadiologistTypes | FormikValues;
  setRadiologist: (params: RadiologistTypes | FormikValues) => void;
  onActionBtnPress: (
    type: "create" | "edit" | "delete",
    item: RadiologistTypes | FormikValues,
  ) => void;
}

type Props = OwnProps;

const status_options = [
  {label: "Status", value: "", color: "black"},
  {label: "Active", value: 1, color: "black"},
  {label: "In-Active", value: 0, color: "black"},
];

const availability_options = [
  {label: "Online Status", value: "", color: "black"},
  {label: "Online", value: 1, color: "black"},
  {label: "Offline", value: 0, color: "black"},
];

const TableView: React.FC<Props> = ({
  radiologists,
  radiologist,
  onActionBtnPress,
}) => {
  const {query, onSetSearch} = useSearch();
  const [options, setOptions] = useState({
    status: "",
    is_online: "",
    date: {
      startDate: null,
      endDate: null,
    },
  });

  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const onChangeStatus = (text: string) => {
    setOptions({...options, ...{status: text}});
  };
  const onChangeIsOnlineStatus = (text: string) => {
    setOptions({...options, ...{is_online: text}});
  };

  const onChangeDateRange = (value: any) => {
    setOptions({...options, ...{date: value}});
  };

  const columns: any = React.useMemo<ColumnDef<RadiologistTypes>[]>(
    () => [
      {
        accessorKey: "id",
        header: "#",
        cell: info => info.row.index + 1,
      },
      {
        accessorKey: "radiologist_name",
        header: "Name",
        enableSorting: false,
        cell: info => info.getValue(),
      },
      {
        accessorKey: "shift_timings",
        header : "Shift"
      },
      {
        accessorKey: "radiologist_type",
        header: "Type",
        enableSorting: false,
        cell: info => {
          return info.row.original?.radiologist_type?.toUpperCase();
        },
      },
      {
        accessorKey: "mobile",
        header: "Contact",
        enableSorting: false,
        cell: info => (
          <>
            <p>{info.row.original.mobile}</p>
            <p className="text-xs text-[#54595E]">{info.row.original.email}</p>
          </>
        ),
      },
      {
        accessorKey: "address",
        header: "Address",
        enableSorting: false,
        cell: info => {info.getValue()},
      },
      {
        accessorKey: "city",
        header: "City",
        enableSorting: false,
        cell: info => {info.getValue()},
      },
      {
        accessorKey: "inserted_time",
        header: "Created At",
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
        accessorKey: "is_online",
        header: "Online Status",
        filterFn: exactMatchFilter,
        cell: info => (
          <Fragment>
            {info.getValue() === 1 ? (
              <StatusLabel color="#D1E7DD" label="Online" />
            ) : (
              <StatusLabel color="#F8D7DA" label="Offline" />
            )}
          </Fragment>
        ),
      },
      {
        accessorKey: "estatus",
        header: "Status",
        filterFn: exactMatchFilter,
        cell: info => (
          <Fragment>
            {info.getValue() === 1 ? (
              <StatusLabel color="#D1E7DD" label="Active" />
            ) : (
              <StatusLabel color="#F8D7DA" label="In Active" />
            )}
          </Fragment>
        ),
      },
      {
        accessorKey: "actions",
        header: "Actions",
        enableSorting: false,
        cell: info => (
          <Actions
            item={info.row.original}
            onPressActionBtn={onActionBtnPress}
          />
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data: radiologists,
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
        if (row.column.id === "estatus") {
          if (
            options.status !== undefined &&
            options.status !== null &&
            options.status !== ""
          ) {
            row.column.setFilterValue(options.status);
          }
        }
        if (row.column.id === "is_online") {
          if (
            options.is_online !== undefined &&
            options.is_online !== null &&
            options.is_online !== ""
          ) {
            row.column.setFilterValue(options.is_online);
          }
        }
        if (row.column.id === "inserted_time") {
          if (options.date.startDate && options.date.endDate) {
            row.column.setFilterValue(options.date);
          }
        }
      });
    });
  }, [options, table]);

  useEffect(() => {
    onSetSearch("");
  }, []);

  return (
    <Fragment>
      <div className="flex w-full justify-between items-center px-2 lg:px-[31px]  gap-6">
        <div
          style={{boxShadow: "0px 1px 4px 0px rgba(0, 0, 0, 0.10)"}}
          className="px-2 h-full py-4 w-full grid lg:grid-cols-4 items-center pl-[20px] flex-wrap gap-6  bg-white rounded-[12px]  ">
          <DateRangePicker value={options.date} setValue={onChangeDateRange} />
          <CustomSelectBox
            label="Status"
            value={options.status}
            setValue={option => onChangeStatus(option.value)}
            options={status_options}
          />
          <CustomSelectBox
            label="Online Status"
            value={options.is_online}
            setValue={option => onChangeIsOnlineStatus(option.value)}
            options={availability_options}
          />
           <button
          onClick={() => onActionBtnPress("create", radiologist)}
          className="text-[16px] font-semibold leading-[18px] w-full h-min px-[24px] py-[16px] min-w-max text-white rounded-[6px] bg-[#0D6EFD]">
          Add New Radiologist
        </button>
        </div>
       
      </div>

      <div className="flex flex-col px-2 lg:px-8 w-full items-center pt-[18px]">
          <table className="table-auto border-collapse">
            <thead className="text-xs border">
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={Math.random() + headerGroup.id}>
                  {headerGroup.headers.map(header => {
                    return (
                      <th
                        scope="col"
                        key={Math.random() + header.id}
                        {...{
                          className: classNames(
                            "px-2 bg-white cursor-pointer",
                            header.column.getCanSort() ? "select-none" : "",
                          ),
                          onClick: header.column.getToggleSortingHandler(),
                        }}>
                        <div className="flex items-center text-xs font-bold">
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          {{asc: <CaretUpIcon />, desc: <CaretDownIcon />}[
                            header.column.getIsSorted() as string
                          ] ?? null}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map(row => {
                return (
                  <tr key={Math.random() + row.id} className="relative">
                    {row.getVisibleCells().map(cell => {
                      return (
                        <td
                          key={Math.random() + cell.id}
                          className="px-2 text-xs font-normal">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <TablePagination table={table} />
      </div>
    </Fragment>
  );
};

export default TableView;
