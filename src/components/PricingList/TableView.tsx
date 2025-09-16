import React from "react";

import "./TableView.css"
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


import useSearch from "@/hooks/useSearch";

import {CaretDownIcon, CaretUpIcon, TablePagination} from "../Table";

import {rankItem} from "@tanstack/match-sorter-utils"
import {UserTypes} from "@/types";

import classNames from "classnames";

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    // Rank the item
    const itemRank = rankItem(row.getValue(columnId), value)

    // Store the itemRank info
    addMeta({itemRank,})
    // Return if the item should be filtered in/out
    return itemRank.passed
}

interface Props {
    list: UserTypes[];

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


const TableView: React.FC<Props> = ({list}) => {
    const {query, onSetSearch} = useSearch();


    const [pagination, setPagination] = React.useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });


    const columns: any = React.useMemo<ColumnDef<UserTypes>[]>(() => [
        {
            accessorKey: "client_branch_id",
            header: "#",
            cell: info => info.row.index + 1
        },
        {
            accessorKey: "modality",
            header: "Modality",
            // enableSorting:false,
            filterFn: exactMatchFilter,
            cell: info => info.getValue()
        },
        {
            accessorKey: "test_type",
            header: "Test Type",
            //  enableSorting:false,
            filterFn: exactMatchFilter,
            cell: info => info.getValue()
        },
        {
            accessorKey: "amount",
            header: "Amount",
            enableSorting: false,
            cell: info => info.getValue()

        },
        {
            accessorKey: "estatus",
            header: "Status",
            filterFn: exactMatchFilter,
            cell: info => {
                const status = info.row.original.estatus === 1 ? "Active" : "Inactive";
                const color = info.row.original.estatus === 2 ? "#84E1BC" : "#84E1BC";
                return <StatusLabel color={color} label={status}/>
            }
        },
        {
            accessorKey: "inserted_time",
            header: "Created on",
            //  enableSorting:false,
            filterFn: dateRangeFilter,
            cell: info => {
                const dateTime: any = info.getValue();
                return (<>
                    <p>{new Date(dateTime).toLocaleDateString()}</p>
                    <p className="text-xs text-[#54595E]">{new Date(dateTime).toLocaleTimeString()}</p>
                </>)
            }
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
            dateRangeFilter: dateRangeFilter
        },
        onGlobalFilterChange: onSetSearch,
        globalFilterFn: fuzzyFilter,
    });


    return (
        <div className="w-full px-5">
            <h1 className="font-semibold text-xl">Pricing List</h1>
            <div className="flex flex-col w-full items-center pt-[10px] rounded-[12px] capitalize text-sm">
                    <table className="table-auto border-collapse w-full">
                        <thead className="text-xs border">
                        {
                            table.getHeaderGroups().map(headerGroup => <tr key={Math.random() + headerGroup.id}
                                                                           className="xs-table-row">
                                {
                                    headerGroup.headers.map((header) => {
                                        return (<th scope="col" key={Math.random() + header.id} {...{
                                            className: classNames("px-2 bg-white cursor-pointer", header.column.getCanSort() ? "select-none" : ""),
                                            onClick: header.column.getToggleSortingHandler(),
                                        }}>
                                            <div className="flex items-center">
                                                {flexRender(header.column.columnDef.header, header.getContext())}
                                                {{
                                                    asc: <CaretUpIcon/>,
                                                    desc: <CaretDownIcon/>,
                                                }[header.column.getIsSorted() as string] ?? null}
                                            </div>
                                        </th>)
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
        </div>
    );
};

export default TableView;



