"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

function formatToday() {
  return new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function CurrentDate() {
  const date = useSyncExternalStore(subscribe, formatToday, () => "");

  return <span>{date || "\u00A0"}</span>;
}
