import React, {Fragment, useEffect, useState} from "react";
import "./TableView.css";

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
import {FormikValues} from "formik";
import {rankItem} from "@tanstack/match-sorter-utils"


import ActionModal from "./ActionModal";
import Actions from "./Actions";
import {BranchTypes} from "@/types";
import useSearch from "@/hooks/useSearch";
import {isStr} from "@/utils/utils";
import TablePagination from "../Table/TablePagination";
import CustomSelectBox from "@/components/Common/CustomSelectBox";

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {

    const itemRank = rankItem(row.getValue(columnId), value)
    addMeta({itemRank,})
    return itemRank.passed
}

interface Props {
    branch: BranchTypes | FormikValues;
    setBranch: (params: BranchTypes | FormikValues) => void;
    list: BranchTypes[];
    onPressActionBtn: (type: "create" | "edit" | "delete" | "change-status", item?: any) => void;
}

const StatusLabel = ({label, color}: { label: string, color: string }) => {
    return (
        <p style={{backgroundColor: color}}
           className="min-w-[80px] max-w-[90px] h-[26px] text-[14px] font-semibold p-2 flex items-center justify-center rounded-[12px]">
            {label}
        </p>
    )
}

const exactMatchFilter = (row: any, id: any, filterValue: any) => {
    return row.original[id] === filterValue;
};

const dateRangeFilter = (row: any, id: any, filterValue: any) => {
    const {startDate, endDate} = filterValue;
    const date = new Date(row.original[id]).getTime();
    const start_date = new Date(startDate).getTime();
    const end_date = new Date(endDate).getTime();
    return start_date <= date && date <= end_date;
}

const status_options = [
    {label: "Status", value: "", color: "black"},
    {label: "Active", value: 1, color: "black"},
    {label: "In-Active", value: 0, color: "black"},
]

const TableView: React.FC<Props> = ({list, branch, onPressActionBtn}) => {

    const {query, onSetSearch} = useSearch();

    const [modalPosition, setModalPosition] = useState<{ x: number; y: number }>({x: 0, y: 0});

    const [showActionModal, setShowActionModal] = useState(false);
    const [options, setOptions] = useState({
        status: "",
        client_type: "",
        date: {startDate: null, endDate: null}
    });

    const [pagination, setPagination] = React.useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });

    const onChangeOptions = (key: string, value: any) => {
        setOptions({...options, ...{[key]: value}});
    }

    // const onChangeDateRange = (value: any) => {
    //     setOptions({...options, ...{date: value}});
    // }


    const columns: any = React.useMemo<ColumnDef<BranchTypes>[]>(() => [
        {
            accessorKey: "id",
            header: "#",
            cell: info => info.row.index + 1
        },
        {
            accessorKey: "branch_name",
            header: "Branch Name",
            enableSorting: false,
            filterFn: exactMatchFilter,
            cell: info => info.getValue()
        },
        {
            accessorKey: "branch_type",
            header: "Type",
            enableSorting: false,
            filterFn: exactMatchFilter,
            cell: info => info.getValue()
        },
        {
            accessorKey: "contact_no",
            header: "Contact",
            filterFn: exactMatchFilter,
            enableSorting: false,
            cell: info => <>
                <p>{info.row.original.contact_no}</p>
                <p className="text-xs text-[#54595E]">{info.row.original.email}</p>
            </>
        },
        {
            accessorKey: "branch_address",
            header: "Address",
            enableSorting: false,
            filterFn: exactMatchFilter,
            cell: info => <>{info.getValue()}</>
        },
        {
            accessorKey: "estatus",
            header: "Status",
            enableSorting: false,
            filterFn: exactMatchFilter,
            cell: info => <>{info.getValue() === 1 ?
                <StatusLabel color="#84E1BC" label="Active"/> :
                <StatusLabel color="#F8D7DA" label="In Active"/>}</>
        },
        {
            accessorKey: "inserted_time",
            header: "Created on",
            enableSorting: false,
            filterFn: dateRangeFilter,
            cell: info => {
                const dateTime: any = info.getValue();
                return (<>
                    <p>{new Date(dateTime).toLocaleDateString()}</p>
                    <p className="text-xs text-[#54595E]">{new Date(dateTime).toLocaleTimeString()}</p>
                </>)
            }
        },
        {
            accessorKey: "actions",
            header: "Actions",
            enableSorting: false,

            cell: info => <Actions item={info.row.original} onPressActionBtn={onPressActionBtn}/>
        }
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

    useEffect(() => {

        table.getHeaderGroups().map(headerGroup => {
            headerGroup.headers.map(row => {

                row.column.setFilterValue("");
                if (row.column.id === "client_type") {
                    if (isStr(options.client_type)) {
                        row.column.setFilterValue(options.client_type);
                    }
                }

                if (row.column.id === "estatus") {
                    if (options.status !== undefined && options.status !== null && options.status !== "") {
                        row.column.setFilterValue(options.status);
                    }
                }
                if (row.column.id === "inserted_time") {
                    if (isStr(options.date.startDate) && isStr(options.date.endDate)) {
                        row.column.setFilterValue(options.date);
                    }
                }
            })
        });

    }, [options, table]);


    useEffect(() => {
        setModalPosition(modalPosition);
    }, []);

    return (
        <Fragment>
            <div className="flex w-full justify-between flex-wrap lg:flex-nowrap items-center px-5 gap-6">
                <div style={{boxShadow: "0px 1px 4px 0px rgba(0, 0, 0, 0.10)"}}
                     className="px-2 h-full py-4 w-full grid lg:grid-cols-4 items-start pl-[20px] gap-6 flex-wrap bg-white rounded-[12px] ">
                    {/* <CustomDateRangePicker value={options.date} setValue={onChangeDateRange} /> */}
                    <CustomSelectBox
                        label="Status"
                        value={options.status}
                        setValue={(option) => onChangeOptions("status", option.value)}
                        options={status_options}
                    />

                   
                </div>
                <button onClick={() => onPressActionBtn("create")}
                            className="text-base font-semibold leading-[18px] w-full lg:w-min h-min lg:px-10 py-3 lg:py-5 min-w-max text-white rounded-[6px] bg-[#0D6EFD]">+
                        Add
                    </button>
            </div>

            <div className="flex flex-col w-full items-center px-5 pt-[10px] rounded-[12px]">
                    <table className="table-auto border-collapse">
                        <thead className="text-xs border">
                        {
                            table.getHeaderGroups().map(headerGroup => <tr key={Math.random() + headerGroup.id}
                                                                           className="xs-table-row">
                                {
                                    headerGroup.headers.map((header) => {
                                        return (<th key={Math.random() + header.id} {...{
                                            className: header.column.getCanSort()
                                                ? "px-2 bg-white cursor-pointer select-none"
                                                : "px-2 bg-white cursor-pointer",
                                            onClick: header.column.getToggleSortingHandler(),
                                        }}>{flexRender(
                                            header.column.columnDef.header,
                                            header.getContext()
                                        )}
                                            {{
                                                asc: " 🔼",
                                                desc: " 🔽",
                                            }[header.column.getIsSorted() as string] ?? null}</th>)
                                    })
                                }
                            </tr>)
                        }
                        </thead>
                        <tbody className="border">
                        {
                            table.getRowModel().rows.map(row => {
                                return (<tr key={Math.random() + row.id} className="h-[1.5rem] relative">
                                    {
                                        row.getVisibleCells().map(cell => {
                                            return (<td key={Math.random() + cell.id} className="px-1 text-sm">
                                                {
                                                    flexRender(cell.column.columnDef.cell, cell.getContext())
                                                }
                                            </td>)
                                        })
                                    }

                                </tr>)
                            })
                        }
                        </tbody>
                    </table>
                    <TablePagination table={table}/>
            </div>

            {
                showActionModal && <ActionModal
                    item={branch}
                    position={modalPosition}
                    onActionBtnPress={onPressActionBtn}
                    closeModal={setShowActionModal}
                />
            }
        </Fragment>
    );
};

export default TableView;



