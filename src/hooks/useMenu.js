import { useEffect, useState } from "react";
import { subscribeMenu } from "../services/orderService.js";
import { cloneDefaultMenu } from "../lib/menu.js";

/** The live kitchen menu (drinks, sugars, extras, snacks), shared by every device. */
export function useMenu() {
  const [menu, setMenu] = useState(cloneDefaultMenu);
  useEffect(() => subscribeMenu(setMenu), []);
  return menu;
}
