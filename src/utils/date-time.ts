import moment from "moment";

function isStr(str: any): boolean {
  return str !== undefined && str !== null && str?.length > 0;
}

function convertDbDateFormat(inputDate: any) {
  if (inputDate === undefined || inputDate === null) {
    return "";
  }
  const format1 = "YYYY-MM-DD HH:mm:ss";
  const datetime = new Date(inputDate);
  return moment(datetime).format(format1);
}

function stdFormattedDate(inputDate: string | Date) {
  if (!isStr(inputDate)) {
    return "";
  }
  if (inputDate == "0000-00-00") {
    return "";
  }
  const format1 = "DD/MM/YYYY";
  const datetime = new Date(inputDate);
  return moment(datetime).format(format1);
}

function calculateTurnaroundTime(insertedTime: any, updatedTime: any): string {
  insertedTime = new Date(insertedTime);
  updatedTime = new Date(updatedTime);
  // Calculate the difference in milliseconds
  const differenceInMs = updatedTime.getTime() - insertedTime.getTime();

  // Convert milliseconds to hours, minutes, and seconds
  const hours = Math.floor(differenceInMs / (1000 * 60 * 60));
  const minutes = Math.floor((differenceInMs % (1000 * 60 * 60)) / (1000 * 60));

  // Format the turnaround time as a string
  return `${hours}h ${minutes}m`;
}

function stdDateFormat(inputDate: any) {
  const datetime = new Date(inputDate);
  return moment(datetime).format("DD/MM/YYYY hh:mm A");
}

function standardDateTime(inputDate: any) {
  if (inputDate === undefined || inputDate === null) {
    return "";
  }
  const format1 = "DD/MM/YYYY hh:mm:ss A";
  const datetime = new Date(inputDate);
  return moment(datetime).format(format1);
}

function stdDateTimeFormat(inputDate: any) {
  const dateFormat = "DD/MM/YYYY";
  const timeFormat = "hh:mm A";
  const datetime = new Date(inputDate);
  return {
    date: moment(datetime).format(dateFormat),
    time: moment(datetime).format(timeFormat),
  };
}

export {
  stdDateFormat,
  stdFormattedDate,
  standardDateTime,
  stdDateTimeFormat,
  convertDbDateFormat,
  calculateTurnaroundTime,
};
