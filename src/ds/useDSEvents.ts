// src/ds/useDSEvents.ts
// Lightweight analytics. Posts a JSON event to VITE_DS_EVENTS_ENDPOINT.
// Fail-open: if the endpoint is missing or down, the tool keeps working.

import { useCallback, useEffect, useRef } from "react";
import { useDS } from "./DSProvider";

export type DSEventName =
  | "tool_opened"
  | "completed"
  | "exported"
  | "routed"
  | "captured";

export interface DSEventPayload {
  [key: string]: string | number | boolean | undefined;
}

export function useDSEvents() {
  const { config } = useDS();
  const openedRef = useRef(false);

  const emit = useCallback(
    (name: DSEventName, payload: DSEventPayload = {}) => {
      if (!config.eventsEndpoint) return;
      const body = JSON.stringify({
        tool: config.tool,
        event: name,
        ts: new Date().toISOString(),
        ...payload,
      });
      // Use sendBeacon when available so events survive page unload.
      try {
        if (navigator.sendBeacon) {
          navigator.sendBeacon(
            config.eventsEndpoint,
            new Blob([body], { type: "application/json" })
          );
          return;
        }
      } catch {
        /* fall through */
      }
      fetch(config.eventsEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => {
        /* swallow */
      });
    },
    [config.eventsEndpoint, config.tool]
  );

  useEffect(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    emit("tool_opened");
  }, [emit]);

  return emit;
}
