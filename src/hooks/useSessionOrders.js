import { useEffect, useState } from "react";
import { backendMode, subscribeSession } from "../services/orderService.js";
import { sortOrders } from "../lib/orders.js";

const initialStatus = { mode: backendMode, state: backendMode === "local" ? "local" : "connecting" };

/** Live orders, tea-ready flag and connection status for one date + session. */
export function useSessionOrders(date, session) {
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({});
  const [status, setStatus] = useState(initialStatus);

  useEffect(() => {
    setMeta({});
    return subscribeSession(date, session, {
      onOrders: (list) => setOrders(sortOrders(list)),
      onMeta: (m) => setMeta(m ?? {}),
      onStatus: setStatus,
    });
  }, [date, session]);

  return { orders, meta, status };
}
