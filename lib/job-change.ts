// The new job starts at midnight in Vienna on 7 January 2027. From then on the
// site lists it and serves the CV that includes it, without a new deploy.
export const JOB_CHANGE_AT = Date.parse("2027-01-07T00:00:00+01:00");

export const jobHasChanged = () => Date.now() >= JOB_CHANGE_AT;
