import React, {useEffect, useState} from "react";
import "./TableView.css";
import {DoctorTypes} from "@/types";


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
import useSearch from "@/hooks/useSearch";
import {rankItem} from "@tanstack/match-sorter-utils";

// import DateRangePicker from "@/components/Common/DateRangePicker";

import {isStr} from "@/utils/utils";
import {api} from "@/api/api";
import CustomSelectBox from "@/components/Common/CustomSelectBox";

import {CaretDownIcon, CaretUpIcon, TablePagination} from "../Table";
import classNames from "classnames";
import Actions from "./Actions";


const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
    // Rank the item
    const itemRank = rankItem(row.getValue(columnId), value)
    // Store the itemRank info
    addMeta({itemRank})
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

const StatusLabel = ({label, color}: { label: string, color: string }) => {
    return (
        <p style={{backgroundColor: color}}
           className="min-w-[80px] max-w-[90px] h-[26px] text-[14px] font-semibold p-2 flex items-center justify-center rounded-[12px]">
            {label}
        </p>
    )
}

interface OwnProps {
    doctor: DoctorTypes;
    setDoctor: (params: DoctorTypes) => void;
    list: DoctorTypes[];
    setShowCreateModal: (args: boolean) => void;
    onActionBtnPress: (type: "create" | "edit" | "delete", item: DoctorTypes) => void;
}

type Props = OwnProps;


const status_options = [
    {label: "Status", value: "", color: "black"},
    {label: "Active", value: 1, color: "black"},
    {label: "In-Active", value: 0, color: "black"},
]

const TableView: React.FC<Props> = ({list, setShowCreateModal, onActionBtnPress}) => {

    const {query, onSetSearch} = useSearch();
    const [specialities, setSpecialities] = useState<any[]>([]);

    const [options, setOptions] = useState({
        status: "",
        speciality: "",
        date: {
            startDate: null,
            endDate: null
        }
    });

    const [pagination, setPagination] = React.useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    });


    const onChangeOption = (key: string, text: any) => {
        setOptions({...options, ...{[key]: text}});
    }
    // const onChangeDateRange = (value: any) => {
    //     setOptions({...options, ...{date: value}});
    // }


    const columns: any = React.useMemo<ColumnDef<DoctorTypes>[]>(() => [
        {
            accessorKey: "id",
            header: "#",
            cell: info => info.row.index + 1
        },
        {
            accessorKey: "doctor_name",
            header: "Name",
            enableSorting: false,
            cell: info => info.getValue()
        },
        {
            accessorKey: "mobile",
            header: "Contact",
            enableSorting: false,
            cell: info => <><p>{info.row.original.mobile}</p>
                <p className="text-xs text-[#54595E]">{info.row.original.email}</p></>
        },
        {
            accessorKey: "speciality",
            header: "Speciality",
            enableSorting: false,
            filterFn: exactMatchFilter,
            cell: info => info.row.original.speciality
        },
        {
            accessorKey: "specialty_focus",
            header: "SubSpecialities",
            enableSorting: false,
            cell: info => info.getValue()
        },
        {
            accessorKey: "address",
            header: "Address",
            enableSorting: false,
            cell: info => <>{info.getValue()}</>
        },
        {
            accessorKey: "inserted_time",
            header: "Created At",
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
            accessorKey: "estatus",
            header: "Status",
            filterFn: exactMatchFilter,
            cell: info => <>{info.getValue() === 1 ?
                <StatusLabel color="#D1E7DD" label="Active"/> :
                <StatusLabel color="#F8D7DA" label="In Active"/>}</>
        },

        {
            accessorKey: "actions",
            header: "Actions",
            enableSorting: false,
            cell: info => <Actions item={info.row.original} onPressActionBtn={onActionBtnPress}/>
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


    const fetchSpecialities = async () => {
        const {status, data: apiData} = await api.get(api.endpoints.speciality.get, {});
        if (status === 200) {
            const {statusCode, data} = apiData;
            if (statusCode === 200) {
                const state_list = data.map((item: { id: number; speciality: string; }) => {
                    return {
                        value: item.speciality,
                        label: item.speciality,
                        color: "black"
                    }
                })
                const defaultValues = [{
                    value: "",
                    label: "Select Speciality",
                    color: "black"
                }]
                setSpecialities([...defaultValues, ...state_list]);
            }
        }
    }


    useEffect(() => {
        table.getHeaderGroups().map(headerGroup => {
            headerGroup.headers.map(row => {

                row.column.setFilterValue("");
                if (row.column.id === "speciality") {
                    if (options.speciality !== undefined && options.speciality !== null && options.speciality !== "") {
                        row.column.setFilterValue(options.speciality);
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
        onSetSearch("");
        fetchSpecialities().catch(err => {
            console.log(err);
        });

    }, []);

    return (
        <>
            <div className="flex w-full justify-between items-center p-5 gap-6">
                <div style={{boxShadow: "0px 1px 4px 0px rgba(0, 0, 0, 0.10)"}}
                     className=" h-full py-4 w-full grid grid-cols-1 lg:grid-cols-4 items-center justify-between px-2 gap-6 flex-wrap bg-white rounded-[12px] ">
                    {/* <DateRangePicker
                        value={options.date}
                        setValue={onChangeDateRange}
                    /> */}
                    <CustomSelectBox
                        label={"Speciality Types"}
                        value={options.speciality}
                        setValue={option => onChangeOption("speciality", option.value)}
                        options={specialities}
                    />

                    <CustomSelectBox
                        label="Status"
                        value={options.status}
                        setValue={(option) => onChangeOption("status", option.value)}
                        options={status_options}
                    />
                   <button
                    onClick={() => setShowCreateModal(true)}
                    className="text-base font-semibold leading-[18px] w-full lg:w-min h-min px-[24px] py-[16px] min-w-max text-white rounded-[6px] bg-[#0D6EFD]">Add
                    New Referral Doctor
                </button>
                </div>
            
            </div>
            <div className="flex flex-col w-full items-center px-5 pt-[18px]">
                    <table className="table-auto border-collapse">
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
                                            <div className="flex items-center text-sm font-bold">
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
                                return (<tr key={Math.random() + row.id} className="relative">
                                    {
                                        row.getVisibleCells().map(cell => {
                                            return (
                                                <td key={Math.random() + cell.id} className="px-2 text-sm font-normal">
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
        </>
    );
}

export default TableView;



