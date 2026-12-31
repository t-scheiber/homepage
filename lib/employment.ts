import masterCV from "./professional-profile.json";
import { jobHasChanged } from "./job-change";

type Job = {
  employer: string;
  title: string;
  start: string;
  end: string | null;
  cv_bullets: string[];
};

const newJob: Job = {
  employer: "Heißenberger GmbH",
  title: "IT Integration and Automation Expert",
  start: "2027-01",
  end: null,
  cv_bullets: [],
};

export function currentEmployment(): Job[] {
  const jobs: Job[] = masterCV.profile.employment;
  return jobHasChanged() ? [newJob, ...jobs] : jobs;
}
