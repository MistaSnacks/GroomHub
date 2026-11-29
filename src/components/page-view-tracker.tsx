"use client";

import { useEffect, useRef } from "react";
import { logPageView } from "@/lib/analytics";

export function PageViewTracker({ listingId }: { listingId: string }) {
    const tracked = useRef<string | null>(null);

    useEffect(() => {
        function track() {
            if (tracked.current === listingId) return;
            tracked.current = listingId;
            void logPageView(listingId);
        }

        if (typeof window.requestIdleCallback === "function") {
            const id = window.requestIdleCallback(track, { timeout: 1500 });
            return () => window.cancelIdleCallback(id);
        }
        const id = window.setTimeout(track, 250);
        return () => window.clearTimeout(id);
    }, [listingId]);

    return null;
}
