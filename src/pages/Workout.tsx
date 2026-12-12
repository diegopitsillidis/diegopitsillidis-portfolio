import { usePageMeta } from '../usePageMeta';

/**
 * Private page: reachable only at /workout. It is not linked from the site, not in the
 * sitemap, and tells search engines not to index it.
 */

interface Exercise {
  readonly name: string;
  readonly sets: string;
  readonly optional?: boolean;
}

interface Day {
  readonly day: string;
  readonly focus: string;
  readonly exercises: readonly Exercise[];
}

const PROGRAM: readonly Day[] = [
  {
    day: 'Monday',
    focus: 'Chest and Triceps',
    exercises: [
      {
        name: 'Barbell Incline Bench Press',
        sets: '1 warm-up set, 2 working sets of 4–6, 6–8 reps',
      },
      {
        name: 'Barbell Bench Press',
        sets: '1 warm-up set, 2 working sets of 4–6, 6–8 reps',
      },
      { name: 'Dips', sets: '2 sets to failure', optional: true },
      { name: 'Dumbbell Skull Crushers', sets: '2 sets of 6–8, 8–10 reps' },
      {
        name: 'Cable Chest Fly',
        sets: '3 sets (lower, mid and upper), 10–12 reps each',
      },
      { name: 'Bent Over Lateral Raise', sets: '2 sets of 8–12 reps' },
      { name: 'Face Pulls', sets: '2 sets of 10–15 reps' },
    ],
  },
  {
    day: 'Wednesday',
    focus: 'Legs and Biceps',
    exercises: [
      {
        name: 'Squat',
        sets: '1 warm-up set, 2 working sets of 6–8, 8–10 reps',
      },
      { name: 'ATG Split Squat', sets: '1 set of 10 reps' },
      {
        name: 'Romanian Deadlift',
        sets: 'Half warm-up set, 2 working sets of 6–8, 8–10 reps',
      },
      {
        name: 'Standing or Bent-Over Calf Raises',
        sets: '2 sets of 10–12 reps (pause at the bottom and top)',
      },
      {
        name: 'Seated Calf Raises',
        sets: '2 sets of 10–12 reps (pause at the bottom and top)',
      },
      { name: 'Barbell Curl', sets: '2 sets of 6–8, 8–10 reps' },
      { name: 'Dumbbell Hammer Curl', sets: '2 sets of 6–8, 8–10 reps' },
      {
        name: 'Preacher Curls, Cable Curls, Incline Curls, etc.',
        sets: 'Extra biceps work',
        optional: true,
      },
    ],
  },
  {
    day: 'Friday',
    focus: 'Back and Shoulders',
    exercises: [
      {
        name: 'Close Grip Front Lat Pull-down',
        sets: '1 warm-up set, 2 working sets of 6–8, 8–10 reps',
      },
      {
        name: 'Overhead Press',
        sets: '1 warm-up set, 2 working sets of 4–6, 6–8 reps',
      },
      { name: 'Cable Seated Rows', sets: '2 sets of 6–8, 8–10 reps' },
      { name: 'Dumbbell Lateral Raises', sets: '4 sets of 10–15 reps' },
      { name: 'Wide Grip Lat Pull-down', sets: '2 sets of 8–10, 10–12 reps' },
      { name: 'Leg Raises', sets: '2 sets of 10–12 reps' },
    ],
  },
];

export default function Workout() {
  usePageMeta({
    title: 'Weekly Workout Program',
    description: 'Weekly workout program.',
    path: '/workout',
    noindex: true,
  });

  return (
    <section className="section workout page-offset">
      <div className="section__inner">
        <h1 className="section__title">Weekly Workout Program</h1>

        <div className="workout__days">
          {PROGRAM.map((day) => (
            <article key={day.day} className="workout__day">
              <h2 className="workout__day-title">
                <span className="workout__day-name">{day.day}</span>
                {day.focus}
              </h2>
              <ol className="workout__list">
                {day.exercises.map((exercise) => (
                  <li key={exercise.name} className="workout__item">
                    <span className="workout__name">
                      {exercise.name}
                      {exercise.optional ? (
                        <span className="workout__tag">Optional</span>
                      ) : null}
                    </span>
                    <span className="workout__sets">{exercise.sets}</span>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>

        <aside className="workout__notes" aria-labelledby="workout-notes-title">
          <h2 id="workout-notes-title" className="workout__day-title">
            Notes
          </h2>
          <ul className="workout__note-list">
            <li>
              Warm-up sets: 6 reps with a very light weight, 3 reps with a
              heavier weight, and 1 rep with a slightly lighter weight than your
              heaviest set.
            </li>
            <li>
              The first working set should always be with the heaviest weight.
            </li>
            <li>
              Progressive overload: increase the weight once you can perform the
              upper end of the rep range. For example, if you can squat
              60&nbsp;kg for 8 reps on your heaviest set, aim for 65&nbsp;kg or
              more next workout.
            </li>
          </ul>
        </aside>
      </div>
    </section>
  );
}
