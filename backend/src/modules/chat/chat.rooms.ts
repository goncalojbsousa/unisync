import type { ObjectId } from "mongodb";
import { getCollections } from "../../db/collections";
import type { ChatRoomKind, CourseDoc, CourseUnitDoc } from "../../db/models";
import { getCourseUnitMap } from "../../lib/academic";
import { getUserEnrollments } from "../../lib/enrollments";
import { hasRole, type RequestActor } from "../../plugins/auth.plugin";

// sala a que um utilizador tem acesso
export interface ChatRoom {
  key: string;
  kind: ChatRoomKind;
  title: string;
  subtitle: string;
  /** so nas conversas individuais: foto do colega, ou null se nao tiver */
  image?: string | null;
}

export function classRoomKey(
  courseId: ObjectId,
  curricularYear: number,
  className: string
): string {
  return `class:${courseId.toHexString()}:${curricularYear}:${className}`;
}

export function unitRoomKey(courseUnitId: ObjectId): string {
  return `unit:${courseUnitId.toHexString()}`;
}

function toUnitRoom(unit: CourseUnitDoc): ChatRoom {
  return { key: unitRoomKey(unit._id), kind: "unit", title: unit.acronym, subtitle: unit.name };
}

function toClassRoom(unit: CourseUnitDoc, className: string, course?: CourseDoc): ChatRoom {
  return {
    key: classRoomKey(unit.courseId, unit.curricularYear, className),
    kind: "class",
    title: className,
    subtitle: `${course?.name ?? "Curso"} · ${unit.curricularYear}.º ano`,
  };
}

// salas de grupo do utilizador no semestre ativo, primeiro as turmas e depois as ucs
// - ucs: as ucs onde esta inscrito e, para docentes, as que leciona
// - turmas: as das inscricoes normais (as cadeiras em atraso sao de outra turma)
// - os docentes nao entram na sala da turma, que e o espaco dos estudantes
export async function listActorRooms(actor: RequestActor): Promise<ChatRoom[]> {
  const c = getCollections();
  const isTeacher = hasRole(actor, "teacher");

  const [enrollments, taughtUnits] = await Promise.all([
    getUserEnrollments(actor.id),
    isTeacher ? c.courseUnits.find({ teacherIds: actor.id }).toArray() : [],
  ]);
  const enrolledUnits = await getCourseUnitMap(enrollments.map((item) => item.courseUnitId));

  const unitRooms = new Map<string, ChatRoom>();
  for (const unit of [...enrolledUnits.values(), ...taughtUnits]) {
    const room = toUnitRoom(unit);
    unitRooms.set(room.key, room);
  }

  const classRooms = new Map<string, ChatRoom>();
  if (!isTeacher) {
    const courseIds = [...enrolledUnits.values()].map((unit) => unit.courseId);
    const courses = await c.courses.find({ _id: { $in: courseIds } }).toArray();

    for (const enrollment of enrollments.filter((item) => !item.isRetake)) {
      const unit = enrolledUnits.get(enrollment.courseUnitId.toHexString());
      if (!unit) continue;
      const course = courses.find((item) => item._id.equals(unit.courseId));
      const room = toClassRoom(unit, enrollment.className, course);
      classRooms.set(room.key, room);
    }
  }

  const byTitle = (a: ChatRoom, b: ChatRoom) => a.title.localeCompare(b.title, "pt");
  return [...[...classRooms.values()].sort(byTitle), ...[...unitRooms.values()].sort(byTitle)];
}
