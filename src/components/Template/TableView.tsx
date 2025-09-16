import React, {useState} from "react";
import "./TableView.css";
import eyeIcon from "@/assets/svg/eye.svg"
import trashIcon from "@/assets/svg/trash-alt.svg"
import editIcon from "@/assets/svg/edit.svg"
import TableContainer from "@/components/Common/TableContainer";
import {Link} from "react-router-dom";
import Select from "@/components/Common/Select";
import DateRangePicker from "@/components/Common/DateRangePicker";

import {TemplateTypes} from "@/types";
import {
    ColumnDef,
    FilterFn,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    PaginationState,
    useReactTable
} from "@tanstack/react-table";
import {rankItem} from "@tanstack/match-sorter-utils";
import useSearch from "@/hooks/useSearch";
import TablePagination from "../Table/TablePagination";

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    // Rank the item
    const itemRank = rankItem(row.getValue(columnId), value)
    // Store the itemRank info
    addMeta({itemRank,})
    // Return if the item should be filtered in/out
    return itemRank.passed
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

const ActiveStatusLabel = () => {
    return (
        <div className="flex px-2 justify-center items-center w-fit h-[1.625rem] rounded"
             style={{backgroundColor: "#28A745", color: "#FFFFFF"}}>
            <p className="capitalize text-sm font-semibold">Active</p>
        </div>
    )
}

const InActiveStatusLabel = () => {
    return (
        <div className="flex px-2 justify-center items-center w-fit h-[1.625rem] rounded"
             style={{backgroundColor: "#D1E7DD", color: "#0A3622"}}>
            <p className="capitalize text-sm font-semibold">In Active</p>
        </div>
    )
}

interface OwnProps {
    list: TemplateTypes[]
}

type Props = OwnProps;
const TableView: React.FC<Props> = ({list}) => {
    const {query, onSetSearch} = useSearch();
    const [options, setOptions] = useState({
        status: 0,
        clientType: "",
        date: {startDate: null, endDate: null}
    });
    const [pagination, setPagination] = React.useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });

    /*  const onChangeOptions = (key:string,text:any)=>{
          setOptions({...options,...{[key]:text}});
      }*/

    const onChangeDateRange = (value: any) => {
        setOptions({...options, ...{date: value}});
    }

    const columns: any = React.useMemo<ColumnDef<TemplateTypes>[]>(() => [
        {
            accessorKey: "id",
            header: "#",
            cell: info => info.getValue()
        },
        {
            accessorKey: "name",
            header: "Name",
            cell: info => info.getValue()
        },
        {
            accessorKey: "category",
            header: "Category",
            filterFn: exactMatchFilter,
            cell: info => info.getValue()
        },
        {
            accessorKey: "date",
            header: "Date",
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
            accessorKey: "status",
            header: "Status",
            filterFn: exactMatchFilter,
            cell: info => <>{
                info.row.original.status === "Active" ? <ActiveStatusLabel/> : <InActiveStatusLabel/>
            }</>
        },
        {
            accessorKey: "actions",
            header: "Actions",
            cell: () =>
                <div className="flex text-center items-center  gap-x-4">
                    <img className="cursor-pointer" src={eyeIcon} alt="view"/>
                    <img className="cursor-pointer" src={editIcon} alt="edit"/>
                    <img className="cursor-pointer" src={trashIcon} alt="delete"/>
                </div>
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
            dateRangeFilter: dateRangeFilter
        },
        onGlobalFilterChange: onSetSearch,
        globalFilterFn: fuzzyFilter,
    });

    return (
        <>
            <div className="flex w-full justify-between  items-center px-[31px] gap-6">
                <div style={{boxShadow: "0px 1px 4px 0px rgba(0, 0, 0, 0.10)"}}
                     className="px-2 h-full py-4 w-full flex items-start pl-[20px] gap-6 flex-wrap bg-white rounded-[12px] ">
                    <DateRangePicker value={options.date} setValue={onChangeDateRange}/>
                    <Select label="Assignee" width="15" onChange={() => {
                    }} options={[]}/>
                    <Select label="Status" width="15" onChange={() => {
                    }} options={[]}/>
                    <Select label="Priority" width="15" onChange={() => {
                    }} options={[]}/>
                </div>
                <Link to={"/templates/create-new-template"}>
                    <button
                        className="text-base font-semibold leading-[18px] w-min h-min px-[1.5rem] py-4 min-w-max text-white rounded-[6px] bg-[#0D6EFD]">
                        Create new Template
                    </button>
                </Link>
            </div>

            <div className="px-[1.938rem] mt-3 w-full">
                <TableContainer>
                    <table className="table-auto border-collapse">
                        <thead className="text-xs border">
                        {
                            table.getHeaderGroups().map(headerGroup => <tr key={Math.random() + headerGroup.id}
                                                                           className="h-[68.7px]">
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
                </TableContainer>
            </div>

        </>

    );
};
export default TableView;






