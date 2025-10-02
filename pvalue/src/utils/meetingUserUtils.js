import { parsePhoneNumberFromString } from "libphonenumber-js";

export const formatDateTime = (isoString) => {
  if (!isoString) return "N/A";
  const date = new Date(isoString);
  if (isNaN(date)) return "N/A";
  return (
    date.toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
    }) +
    " " +
    date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
  );
};

export const getFullName = (user) => {
  return `${user.FirstName || ""} ${user.LastName || ""}`.trim() || "N/A";
};

export const getMeetingName = (data, meetingId) => {
  if (meetingId) {
    const users = data?.data?.data || [];
    if (users.length > 0 && users[0].Meeting?.MeetingName) {
      return users[0].Meeting.MeetingName;
    }
    return "Selected Meeting";
  }
  return "All Meetings";
};

export const getUniqueValues = (data, key) => {
  const values = new Set();
  data.forEach((user) => {
    let value;
    switch (key) {
      case "meetingName":
        value = user.Meeting?.MeetingName;
        break;
      case "status":
        value = user.Status;
        break;
      case "state":
        value = user.State;
        break;
      case "emailId":
        value = user.EmailId;
        break;
      case "departureFlightNumber":
        value = user.DepartureFlightNumber;
        break;
      case "originAirport":
        value = user.OriginAirport;
        break;
      case "destinationAirport":
        value = user.DestinationAirport;
        break;
      case "attendeeType":
        value = user.AttendeeType;
        break;
      case "carrierCode":
        value = user.CarrierCode;
        break;
      case "createdBy":
        value = user.CreatedBy;
        break;
      default:
        value = null;
    }
    if (value && value !== "N/A") {
      values.add(value);
    }
  });
  return Array.from(values).sort();
};

export const getCellValue = (user, colKey) => {
  switch (colKey) {
    case "meetingName":
      return user.Meeting?.MeetingName || "N/A";
    case "emailId":
      return user.EmailId || "N/A";
    case "status":
      return user.Status || "N/A";
    case "state":
      return user.State || "N/A";
    case "departureFlightNumber":
      return user.DepartureFlightNumber || "N/A";
    case "departureDateTime":
      return formatDateTime(user.DepartureDateTime);
    case "arrivalDateTime":
      return formatDateTime(user.ArrivalDateTime);
    case "originAirport":
      return user.OriginAirport || "N/A";
    case "destinationAirport":
      return user.DestinationAirport || "N/A";
    case "fullName":
      return getFullName(user);
    case "attendeeType":
      return user.AttendeeType || "N/A";
    case "phoneNumber":
      return user.PhoneNumber || "N/A";
    case "carrierCode":
      return user.CarrierCode || "N/A";
    case "createdBy":
      return user.CreatedBy || "N/A";
    default:
      return "N/A";
  }
};

export const getBadgeClass = (type, value) => {
  if (!value || value === "N/A") return "";
  const normalized = value.toLowerCase().replace(/\s/g, "");
  return `${type}-badge ${type}-${normalized}`;
};

export const COLUMNS = [
  {
    key: "meetingName",
    label: "Meeting Name",
    sortable: true,
    sortKey: "meetingname",
    filterable: true,
    filterKey: "meetingName",
    filterType: "select",
  },
  {
    key: "emailId",
    label: "Email",
    sortable: true,
    sortKey: "emailid",
    filterable: true,
    filterKey: "emailId",
    filterType: "text",
  },
  {
    key: "status",
    label: "Status",
    sortable: true,
    sortKey: "status",
    filterable: true,
    filterKey: "status",
    filterType: "select",
  },
  {
    key: "state",
    label: "State",
    sortable: true,
    sortKey: "state",
    filterable: true,
    filterKey: "state",
    filterType: "select",
  },
  {
    key: "departureFlightNumber",
    label: "Flight Number",
    sortable: true,
    sortKey: "departureflightnumber",
    filterable: true,
    filterKey: "departureFlightNumber",
    filterType: "text",
  },
  {
    key: "departureDateTime",
    label: "Departure Date",
    sortable: true,
    sortKey: "departuredatetime",
    filterable: true,
    filterKey: "departureDateTime",
    filterType: "date",
  },
  {
    key: "arrivalDateTime",
    label: "Arrival Date",
    sortable: true,
    sortKey: "arrivaldatetime",
    filterable: true,
    filterKey: "arrivalDateTime",
    filterType: "date",
  },
  {
    key: "originAirport",
    label: "Origin Airport",
    sortable: true,
    sortKey: "originairport",
    filterable: true,
    filterKey: "originAirport",
    filterType: "text",
  },
  {
    key: "destinationAirport",
    label: "Destination Airport",
    sortable: true,
    sortKey: "destinationairport",
    filterable: true,
    filterKey: "destinationAirport",
    filterType: "text",
  },
  {
    key: "fullName",
    label: "Full Name",
    sortable: true,
    sortKey: "fullname",
    filterable: true,
    filterKey: "fullName",
    filterType: "text",
  },
  {
    key: "attendeeType",
    label: "Attendee Type",
    sortable: true,
    sortKey: "attendeetype",
    filterable: true,
    filterKey: "attendeeType",
    filterType: "text",
  },
  {
    key: "phoneNumber",
    label: "Phone Number",
    sortable: true,
    sortKey: "phonenumber",
    filterable: true,
    filterKey: "phoneNumber",
    filterType: "text",
  },
  {
    key: "carrierCode",
    label: "Carrier Code",
    sortable: true,
    sortKey: "carriercode",
    filterable: true,
    filterKey: "carrierCode",
    filterType: "text",
  },
  {
    key: "createdBy",
    label: "Created By",
    sortable: true,
    sortKey: "createdby",
    filterable: true,
    filterKey: "createdBy",
    filterType: "text",
  },
];

export const VISIBILITY_STORAGE_KEY = "meetinguser-column-visibility-v2";

export const getDefaultVisibility = () => {
  const visibility = {};
  COLUMNS.forEach((col) => {
    visibility[col.key] = true;
  });
  return visibility;
};

export const getDefaultFilters = () => ({
  meetingName: "",
  emailId: "",
  status: "",
  state: "",
  departureFlightNumber: "",
  departureDateTime: "",
  arrivalDateTime: "",
  originAirport: "",
  destinationAirport: "",
  fullName: "",
  attendeeType: "",
  phoneNumber: "",
  carrierCode: "",
  createdBy: "",
});

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(value) {
  if (!value) return "Email is required";
  if (!emailRegex.test(value)) return "Invalid email format";
  return true;
}

export function validatePhoneNumber(value) {
  if (!value) return "Phone number is required";
  try {
    const phoneNumber = parsePhoneNumberFromString(value);
    if (!phoneNumber || !phoneNumber.isValid()) return "Invalid phone number";
    return true;
  } catch {
    return "Invalid phone number";
  }
}

export function validateInteger(value) {
  if (!value) return "This field is required";
  if (!/^\d+$/.test(value)) return "Must be a number";
  return true;
}

export function validateRequired(value, fieldName = "This field") {
  if (!value || String(value).trim() === "") return `${fieldName} is required`;
  return true;
}

export function validateArrivalBeforeDeparture(
  arrivalDate,
  arrivalTime,
  departureDate,
  departureTime
) {
  if (!arrivalDate) return "Arrival date is required";
  if (!arrivalTime) return "Arrival time is required";
  if (!departureDate) return "Departure date is required";
  if (!departureTime) return "Departure time is required";

  const arrival = new Date(`${arrivalDate}T${arrivalTime}`);
  const departure = new Date(`${departureDate}T${departureTime}`);
  if (arrival < departure)
    return "Arrival date/time cannot be before departure";
  return true;
}

export function validateFormData(data) {
  const errors = {};

  if (
    validateArrivalBeforeDeparture(
      data.arrivalDate,
      data.arrivalTime,
      data.departureDate,
      data.departureTime
    ) !== true
  ) {
    errors.arrivalDate = "Arrival date/time cannot be before departure";
    errors.arrivalTime = "Arrival date/time cannot be before departure";
  }

  const emailValid = validateEmail(data.emailId);
  if (emailValid !== true) errors.emailId = emailValid;

  const phoneValid = validatePhoneNumber(data.phoneNumber);
  if (phoneValid !== true) errors.phoneNumber = phoneValid;

  const flightNumValid = validateInteger(data.departureFlightNumber);
  if (flightNumValid !== true) errors.departureFlightNumber = flightNumValid;

  const requiredFields = [
    ["firstName", "First Name"],
    ["lastName", "Last Name"],
    ["attendeeType", "Attendee Type"],
    ["carrierCode", "Carrier Code"],
    ["emailId", "Email"],
    ["phoneNumber", "Phone Number"],
    ["departureFlightNumber", "Flight Number"],
    ["arrivalDate", "Arrival Date"],
    ["arrivalTime", "Arrival Time"],
    ["departureDate", "Departure Date"],
    ["departureTime", "Departure Time"],
  ];

  requiredFields.forEach(([field, name]) => {
    const valid = validateRequired(data[field], name);
    if (valid !== true) errors[field] = valid;
  });

  return Object.keys(errors).length ? errors : null;
}
