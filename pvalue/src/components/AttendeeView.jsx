// src/pages/AttendeeView.jsx
import { useEffect, useState } from "react";
import { useParams, NavLink, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/attendee-view.css";

const api = axios.create({
  baseURL: "https://localhost:7025",
  withCredentials: true,
});

/* ---------- date helpers ---------- */
function tryParseDate(d) {
  if (!d) return null;

  if (typeof d === "string") {
    const msMatch = d.match(/\/Date\((\d+)\)\//); // old .NET
    if (msMatch) {
      const dt = new Date(Number(msMatch[1]));
      return isNaN(dt) ? null : dt;
    }
  }
  if (typeof d === "number") {
    const dt = new Date(d);
    return isNaN(dt) ? null : dt;
  }
  if (typeof d === "string") {
    let s = d.trim();
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?$/.test(s)) s = s.replace(" ", "T");

    const us = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d{1,2}):(\d{2}) ?([APap][Mm])$/);
    if (us) {
      let [_, mm, dd, yyyy, hh, min, ampm] = us;
      mm = mm.padStart(2, "0");
      dd = dd.padStart(2, "0");
      let H = Number(hh) % 12;
      if (ampm.toLowerCase() === "pm") H += 12;
      const dt = new Date(`${yyyy}-${mm}-${dd}T${String(H).padStart(2, "0")}:${min}:00`);
      return isNaN(dt) ? null : dt;
    }

    const dt = new Date(s);
    if (!isNaN(dt)) return dt;
  }
  return null;
}
const toIso = (d) => {
  const dt = tryParseDate(d);
  return dt ? dt.toISOString() : null;
};
const fmtDate = (iso) =>
  !iso
    ? ""
    : new Date(iso).toLocaleDateString(undefined, {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
const fmtTime = (iso) =>
  !iso
    ? ""
    : new Date(iso).toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

/* ---------- normalize one attendee (wide fallbacks) ---------- */
function normalize(x) {
  if (!x) return null;

  const firstName = x.FirstName ?? x.firstName ?? "";
  const lastName = x.LastName ?? x.lastName ?? "";
  const fullName =
    (x.FullName ?? x.fullName ?? "").trim() ||
    [firstName, lastName].filter(Boolean).join(" ").trim();

  // Dates
  const departureIso = toIso(
    x.DepartureDateTime ??
      x.departureDateTime ??
      `${x.DepartureDate ?? ""} ${x.DepartureTime ?? ""}`
  );
  const arrivalIso = toIso(
    x.ArrivalDateTime ??
      x.arrivalDateTime ??
      `${x.ArrivalDate ?? ""} ${x.ArrivalTime ?? ""}`
  );

  // Meeting name fallbacks (sometimes only MeetingID comes back)
  const meetingName =
    x.MeetingName ??
    x.meetingName ??
    x.Meeting?.MeetingName ??
    x.meeting?.meetingName ??
    ""; // will hydrate later if still blank

  // Email fallbacks — added emailId (camelCase)
  const email =
    x.EmailId ??
    x.emailId ??  // <— added
    x.EmailID ??
    x.Email ??
    x.email ??
    "";

  // Flight number fallbacks — added departureFlightNumber (camelCase)
  const flightNumber =
    x.DepartureFlightNumber ??
    x.departureFlightNumber ?? // <— added
    x.DepartureFlightNo ??
    x.FlightNumber ??
    x.flightNumber ??
    x.Departure_Flight_Number ??
    "";

  // Code type fallbacks
  const codeType =
    x.CodeType ??
    x.codeType ??
    x.CodeShare ??
    x.CodeShareType ??
    x.CodeshareType ??
    x.codeshare ??
    "";

  return {
    id: x.Id ?? x.id,
    meetingId: x.MeetingID ?? x.meetingID ?? x.meetingId ?? 0,
    meetingName,
    firstName,
    lastName,
    fullName,
    email,
    phone: x.PhoneNumber ?? x.phoneNumber ?? "",
    attendeeType: x.AttendeeType ?? x.attendeeType ?? "",
    carrierCode: x.CarrierCode ?? x.carrierCode ?? x.CarrierName ?? x.carrierName ?? "",
    codeType,
    flightLabel: x.FlightLabel ?? x.FlightType ?? x.flightType ?? "",
    flightNumber,
    originAirport: x.OriginAirport ?? x.originAirport ?? "",
    destinationAirport: x.DestinationAirport ?? x.destinationAirport ?? "",
    departureIso,
    arrivalIso,
  };
}

/* ---------- merge helper: fill missing fields from another source ---------- */
function mergeMissing(base, extra) {
  if (!base) return extra;
  if (!extra) return base;
  const out = { ...base };
  for (const k of Object.keys(extra)) {
    if (
      (out[k] === undefined || out[k] === null || out[k] === "" || out[k] === 0) &&
      extra[k] !== undefined &&
      extra[k] !== null &&
      extra[k] !== "" &&
      extra[k] !== 0
    ) {
      out[k] = extra[k];
    }
  }
  return out;
}

export default function AttendeeView() {
  const { id } = useParams();
  const nav = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      setErr("");
      setData(null);

      // 1) Preferred: single-attendee endpoint
      let primary = null;
      let rawPrimary = null;
      try {
        const r1 = await api.get(`/GetMeetingUserById`, { params: { id } });
        const p1 = r1?.data?.Data ?? r1?.data?.data ?? r1?.data;
        rawPrimary = Array.isArray(p1) ? p1[0] : p1;
        primary = normalize(rawPrimary);
      } catch {
        // ignore; we will try fallback
      }

      // 2) Fallback/hydration
      let hydrated = primary;
      try {
        const needHydration =
          !primary ||
          !primary.meetingName ||
          !primary.email ||
          !primary.flightNumber ||
          !primary.codeType;

        const meetingId =
          (rawPrimary?.MeetingID ?? rawPrimary?.meetingID ?? rawPrimary?.meetingId) ??
          (primary?.meetingId ?? null) ??
          null;

        if (needHydration && (meetingId || id)) {
          const r2 = await api.get(`/api/attenddes`, {
            params: { id: meetingId ?? id },
          });
          const p2 = r2?.data?.Data ?? r2?.data?.data ?? r2?.data;
          const arr = Array.isArray(p2) ? p2 : [];

          const wantedId = Number(id);
          const rawList =
            arr.find((x) => Number(x.Id ?? x.id) === wantedId) ||
            (arr.length ? arr[0] : null);

          const normList = normalize(rawList);
          if (normList) hydrated = mergeMissing(primary, normList);
        }
      } catch {
        // ignore hydration errors
      }

      if (!cancelled) {
        if (hydrated) setData(hydrated);
        else setErr("No attendee found for this ID.");
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="container-fluid px-3">
      <div className="att-view">
        <div className="att-view__header">
          <div>
            <div className="crumbs">
              <NavLink to="/attendees">Attendee</NavLink>
              <span>›</span>
              <span>View Attendee</span>
            </div>
            <h2 className="title">View Attendee</h2>
          </div>
          <div className="header-actions">
            <button className="btn btn-outline-secondary" onClick={() => nav(-1)}>
              Back
            </button>
            <NavLink className="btn btn-primary" to={`/attendees/edit/${id}`}>
              Edit
            </NavLink>
          </div>
        </div>

        {loading && <div className="alert alert-info mt-3">Loading…</div>}
        {err && !loading && <div className="alert alert-danger mt-3">{err}</div>}

        {data && !loading && (
          <div className="att-card">
            <div className="grid">
              <Info label="Meeting Name" value={data.meetingName} />
              <Info label="First Name" value={data.firstName} />
              <Info label="Last Name" value={data.lastName} />
              <Info label="Email" value={data.email} mono />

              <Info label="Phone Number" value={data.phone} />
              <Info label="Attendee Type" value={data.attendeeType} />

              <Info label="Carrier Code" value={data.carrierCode} />
              
              <Info label="Flight Label" value={data.flightLabel} />
              <Info label="Flight Number" value={data.flightNumber} /> {/* fixed */}

              <Info label="Departure Date" value={fmtDate(data.departureIso)} />
              <Info label="Arrival Date" value={fmtDate(data.arrivalIso)} />
              <Info label="Departure Time" value={fmtTime(data.departureIso)} />
              <Info label="Arrival Time" value={fmtTime(data.arrivalIso)} />

              <Info label="Origin Airport" value={data.originAirport} />
              <Info label="Destination Airport" value={data.destinationAirport} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Info({ label, value, mono = false, span = 1 }) {
  return (
    <div className={`info-field ${span === 2 ? "span-2" : ""}`}>
      <div className="info-label">{label}</div>
      <div className={`info-value ${mono ? "mono" : ""}`}>{value || "-"}</div>
    </div>
  );
}
