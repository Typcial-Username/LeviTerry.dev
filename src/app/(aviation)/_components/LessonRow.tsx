import type { Lesson } from "../../../lib/aviation/hours";
import { hrs, pad2 } from "../../../lib/aviation/format";
import { Tags } from "./Tags";

/** Date and lesson number, title and aircraft, maneuver tags, then TIME / DUAL / LDG. */
export function LessonRow({ lesson }: { lesson: Lesson }) {
  return (
    <article className="av-panel av-lesson">
      <div className="av-lesson__when">
        <time dateTime={lesson.date}>{lesson.date}</time>
        <br />
        <span className="av-muted">LESSON {pad2(lesson.n)}</span>
      </div>
      <div className="av-lesson__what">
        <h3 className="av-lesson__title">{lesson.title}</h3>
        <div className="av-small" style={{ fontSize: 14 }}>
          {lesson.aircraft} · {lesson.tail}
        </div>
      </div>
      <div className="av-lesson__tags">
        <Tags items={lesson.tags} label="Maneuvers" />
      </div>
      <dl className="av-lesson__nums">
        <div>
          <dt>TIME</dt>
          <dd>{hrs(lesson.time)}</dd>
        </div>
        <div>
          <dt>DUAL</dt>
          <dd>{hrs(lesson.dual)}</dd>
        </div>
        <div>
          <dt>LDG</dt>
          <dd>{lesson.ldg}</dd>
        </div>
      </dl>
    </article>
  );
}
