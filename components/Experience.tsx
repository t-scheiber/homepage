import { currentEmployment } from "@/lib/employment";

const month = (value: string) =>
  new Date(`${value}-01T00:00:00Z`).toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

// The same roles as the CV that is being served.
export default function Experience() {
  return (
    <section className="home-experience" aria-labelledby="experience-title">
      <h2 id="experience-title">Experience</h2>
      <ol>
        {currentEmployment().map((job) => (
          <li key={`${job.employer}-${job.start}`}>
            <p className="home-experience-dates">
              <time dateTime={job.start}>{month(job.start)}</time>
              {" to "}
              {job.end ? (
                <time dateTime={job.end}>{month(job.end)}</time>
              ) : (
                "today"
              )}
            </p>
            <div>
              <h3>{job.title}</h3>
              <p className="home-experience-employer">{job.employer}</p>
              {job.cv_bullets[0] && <p>{job.cv_bullets[0]}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
