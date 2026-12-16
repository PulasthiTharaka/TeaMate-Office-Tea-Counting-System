import { useEffect, useState } from "react";
import { subscribeAuth, subscribeSetup, subscribeUsers } from "../services/authService.js";
import { subscribeDepartments, subscribeMenu } from "../services/deptService.js";
import { subscribeBoard, subscribeDeptOrders, subscribeMyOrders, subscribeSessionMeta } from "../services/orderService.js";
import { onStatus } from "../services/backend.js";
import { cloneDefaultMenu } from "../lib/menu.js";

/* Thin React wrappers around the live service subscriptions. Each returns `null` until the first result. */

export function useSetup() {
  const [setup, setSetup] = useState({ ready: false, hasAdmin: true });
  useEffect(() => subscribeSetup(setSetup), []);
  return setup;
}

export function useAuth() {
  const [auth, setAuth] = useState({ status: "loading", profile: null });
  useEffect(() => subscribeAuth(setAuth), []);
  return auth;
}

export function useDepartments() {
  const [depts, setDepts] = useState(null);
  useEffect(() => subscribeDepartments(setDepts), []);
  return depts;
}

export function useConnection() {
  const [status, setStatus] = useState({ state: "connecting" });
  useEffect(() => onStatus(setStatus), []);
  return status;
}

export function useMenu(deptId) {
  const [menu, setMenu] = useState(cloneDefaultMenu);
  useEffect(() => (deptId ? subscribeMenu(deptId, setMenu) : undefined), [deptId]);
  return menu;
}

export function useSessionMeta(deptId, date, session) {
  const [meta, setMeta] = useState({});
  useEffect(() => {
    setMeta({});
    return deptId ? subscribeSessionMeta(deptId, date, session, (m) => setMeta(m ?? {})) : undefined;
  }, [deptId, date, session]);
  return meta;
}

export function useBoard(deptId, date, session) {
  const [orders, setOrders] = useState(null);
  useEffect(() => {
    setOrders(null);
    return deptId ? subscribeBoard(deptId, date, session, setOrders) : undefined;
  }, [deptId, date, session]);
  return orders;
}

export function useMyOrders(deptId, uid) {
  const [orders, setOrders] = useState(null);
  useEffect(() => {
    setOrders(null);
    return deptId && uid ? subscribeMyOrders(deptId, uid, setOrders) : undefined;
  }, [deptId, uid]);
  return orders;
}

/** Orders of several departments from `fromDate` on (admin statistics, tea maker history). */
export function useDeptOrders(deptIds, fromDate) {
  const key = deptIds.join(",");
  const [byDept, setByDept] = useState({});
  useEffect(() => {
    setByDept({});
    const ids = key ? key.split(",") : [];
    const stops = ids.map((id) => subscribeDeptOrders(id, fromDate, (list) => setByDept((prev) => ({ ...prev, [id]: list }))));
    return () => stops.forEach((s) => s());
  }, [key, fromDate]);
  const loaded = key === "" || key.split(",").every((id) => byDept[id]);
  return loaded ? Object.values(byDept).flat() : null;
}

export function useUsers(enabled) {
  const [users, setUsers] = useState(null);
  useEffect(() => (enabled ? subscribeUsers(setUsers) : undefined), [enabled]);
  return users;
}
