import moment from "moment/moment";

export const getCurrentTimestamp = (timeFormat) => {
   return moment().format("LLL");
}