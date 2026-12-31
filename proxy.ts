import { NextResponse, type NextRequest } from "next/server";
import { jobHasChanged } from "@/lib/job-change";

// The CV keeps its address. Only the file behind it changes with the job.
export function proxy(request: NextRequest) {
  if (!jobHasChanged()) return NextResponse.next();
  return NextResponse.rewrite(
    new URL("/files/pdf/ScheiberThomasCV-2027-01-07.pdf", request.url),
  );
}

export const config = { matcher: "/files/pdf/ScheiberThomasCV.pdf" };
