"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Case studies used to live at /workprojects#platform. The fragment never
// reaches the server, so old links are forwarded here.
export default function LegacyCaseLinks({
  routes,
}: {
  routes: Record<string, string>;
}) {
  const router = useRouter();
  useEffect(() => {
    const forward = () => {
      const id = window.location.hash.slice(1);
      if (Object.hasOwn(routes, id)) router.replace(routes[id]);
    };
    forward();
    window.addEventListener("hashchange", forward);
    return () => window.removeEventListener("hashchange", forward);
  }, [router, routes]);
  return null;
}
