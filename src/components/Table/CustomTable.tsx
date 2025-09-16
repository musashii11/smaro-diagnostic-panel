import React from "react";
import {flexRender, Table} from "@tanstack/react-table";

import {
  CaretDownIcon,
  CaretUpIcon,
  TablePagination,
} from "@/components/Table/index";
import classNames from "classnames";

interface OwnProps {
  table: Table<any>;
}

type Props = OwnProps;

const CustomTable: React.FC<Props> = ({table}) => {
  return (
    <div className="px-2 lg:px-8">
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
        <tbody className="border">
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
  );
};

export default CustomTable;
