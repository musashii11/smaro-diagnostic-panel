import React, {useEffect, useState} from "react";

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
import {rankItem} from "@tanstack/match-sorter-utils"

import Layout from "../../shared/Layout";
import {showErrorToast} from "@/utils/notify";
import useAuth from "@/hooks/useAuth";
import {api} from "@/api/api";
import TableContainer from "../../components/Home/TableContainer";

import {CreditHistoryTypes} from "@/types";
import useSearch from "@/hooks/useSearch";
import {isStr} from "@/utils/utils";
import {TablePagination} from "../../components/Table";

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {

    const itemRank = rankItem(row.getValue(columnId), value)
    addMeta({itemRank,})
    return itemRank.passed
}

interface Props {

    list: CreditHistoryTypes[];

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

interface CreditHistoryData {
    client_branch_id: number,
    client_id: number,
    comments: string,
    estatus: number,
    id: number,
    inserted_time: string,
    order_id: string,
    payment_status: string,
    payment_type: string,
    points_credited: number,
    transaction_id: string
}


const CreditHistoryTable: React.FC<Props> = () => {
    const [creditHistoryData, setCreditHistoryData] = useState<CreditHistoryData[]>([])
    const {query, onSetSearch} = useSearch();
    const {user} = useAuth();
    const [isLoading, setIsLoading] = useState(false);


    const [options] = useState({
        status: "",
        client_type: "",
        date: {startDate: "", endDate: ""}
    });

    const [pagination, setPagination] = React.useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });


    const getCreditBalanceHistory = async (branchId: number) => {
        if (!branchId) {
            showErrorToast("Please enter valid branch id");
            return;
        }
        try {
            setIsLoading(true);
            const {
                status: apiStatus,
                data: apiData
            } = await api.get(api.endpoints.wallet.creditHistory + "/" + branchId, {});
            if (apiStatus === 200) {
                setIsLoading(false);
                const {message, statusCode, data} = apiData;
                if (statusCode === 200) {
                    setCreditHistoryData(data)
                } else {
                    showErrorToast(message);
                }
            }
        } catch (e) {
            setIsLoading(false);
            console.log(e)
        }
    }

    useEffect(() => {

        if (user.client_branch_id) {
            void (async () => {
                await getCreditBalanceHistory(user.client_branch_id);
            })();
        }

    }, [user.client_branch_id])


    const columns: any = React.useMemo<ColumnDef<CreditHistoryTypes>[]>(() => [
        {
            accessorKey: "id",
            header: "#",
            cell: info => info.row.index + 1
        },
        {
            accessorKey: "order_id",
            header: "Order ID",
            //   enableSorting: false,
            filterFn: exactMatchFilter,
            cell: info => info.getValue()
        },
        {
            accessorKey: "transaction_id",
            header: "Transaction ID",
            //  enableSorting:false,
            filterFn: exactMatchFilter,
            cell: info => info.getValue()
        },
        {
            accessorKey: "payment_type",
            header: "Type",
            //    enableSorting: false,
            filterFn: exactMatchFilter,
            cell: info => <>{info.getValue()}</>
        },
        {
            accessorKey: "payment_status",
            header: "Status",
            enableSorting: false,
            filterFn: exactMatchFilter,
            cell: info => <>{info.getValue() &&
                <StatusLabel color="#84E1BC" label={`${info.row.original.payment_status}`}/>}</>

        },
        {
            accessorKey: "inserted_time",
            header: "Created on",
            //    enableSorting: false,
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
            accessorKey: "points_credited",
            header: "Credited",
            enableSorting: false,
            cell: info => <>{info.getValue()}</>
            // cell:info=><Actions item={info.row.original}/>
        }

    ], []);

    const table = useReactTable({
        data: creditHistoryData,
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

    return (
        <Layout isLoading={isLoading}>

            <div className="flex flex-col w-full  pt-[10px] rounded-[12px]  px-5">
                <div><h2 className="font-semibold text-gray-600 text-2xl my-3">Points Credit History</h2></div>

                <TableContainer>
                    <table className="table-auto border-collapse text-center">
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
                </TableContainer>
            </div>
        </Layout>
    );
};

export default CreditHistoryTable;



