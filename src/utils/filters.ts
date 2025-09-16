import {rankItem} from "@tanstack/match-sorter-utils";
import {FilterFn} from "@tanstack/react-table";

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

const status_options = [
  {label: "Status", value: "", color: "black", id: 0},
  {label: "Active", value: 1, color: "black", id: 0},
  {label: "In-Active", value: 0, color: "black", id: 0},
];

export {fuzzyFilter, exactMatchFilter, dateRangeFilter, status_options};
