/**
 * Numbers for the redrawn charts, copied from the LMS API responses for the
 * showcase database (demo/capture.js → api-dump.json). The LMS computed them
 * from the seeded lessons, homework and tests; none is typed in for effect.
 */

// GET portal/students/{id}/achievements/ and …/reports/monthly/ (trend[].xp)
export const student = {
  level: 5,
  totalXp: 1011,
  sources: [
    { label: "Attendance", xp: 340 },
    { label: "Homework", xp: 634 },
    { label: "Tests", xp: 37 },
  ],
  months: [
    { label: "Oct", xp: 213 },
    { label: "Nov", xp: 389 },
    { label: "Dec", xp: 409 },
  ],
};

// /app/kpi for December. The LMS weighs the five criteria equally (KPI_WEIGHTS).
export const kpi = {
  overall: 88.3,
  criteria: [
    { label: "Attendance", value: 91.5 },
    { label: "Homework", value: 87 },
    { label: "Lessons held", value: 96.3 },
    { label: "Progress", value: 85 },
    { label: "Test results", value: 81.9 },
  ],
};
