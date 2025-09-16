import moment from "moment";

function convertDbDateFormat(inputDate: string | Date) {
  const datetime = new Date(inputDate);
  return moment(datetime).format("YYYY-MM-DD HH:mm:ss");
}

function dateFormat(inputDate: any) {
  const datetime = new Date(inputDate);
  return moment(datetime).format("DD-MM-YYYY hh:mm A");
}

function shortDateFormat(inputDate: any) {
  const datetime = new Date(inputDate);
  return moment(datetime).format("DD/MM");
}

function stdDateFormat(inputDate: any) {
  const datetime = new Date(inputDate);
  return moment(datetime).format("DD/MM/YYYY hh:mm A");
}

function stdDateTimeFormat(inputDate: any) {
  const datetime = new Date(inputDate);
  return {
    date: moment(datetime).format("DD/MM/YYYY"),
    time: moment(datetime).format("hh:mm A"),
  };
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

function getMonths(year = new Date().getFullYear()) {
  // Array of month names
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Map over the month names to create the required array
  return monthNames.map((name, index) => {
    const days = new Date(year, index + 1, 0).getDate(); // Get number of days in the month
    return {
      month: index + 1, // month number (1-12)
      name, // month name
      days, // days in the month
      year, // specified year
    };
  });
}

export {
  getMonths,
  dateFormat,
  stdDateFormat,
  shortDateFormat,
  stdDateTimeFormat,
  convertDbDateFormat,
  calculateTurnaroundTime,
};
