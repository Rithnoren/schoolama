import { notFound } from "next/navigation";
import RecordDetails from "@/components/RecordDetails";
import {
  assignmentsData,
  classesData,
  eventsData,
  examsData,
  lessonsData,
  parentsData,
  subjectsData,
} from "@/lib/data";

type DetailEntity =
  | "parents"
  | "subjects"
  | "classes"
  | "lessons"
  | "exams"
  | "assignments"
  | "events";

type RecordDetailsPageData = {
  label: string;
  title: string;
  subtitle: string;
  backHref: string;
  record: object;
};

type PageProps = {
  params: Promise<{ entity: string; id: string }>;
};

const detailEntities: DetailEntity[] = [
  "parents",
  "subjects",
  "classes",
  "lessons",
  "exams",
  "assignments",
  "events",
];

const isDetailEntity = (value: string): value is DetailEntity =>
  detailEntities.some((entity) => entity === value);

const findRecord = (
  entity: DetailEntity,
  id: number,
): RecordDetailsPageData | null => {
  switch (entity) {
    case "parents": {
      const record = parentsData.find((item) => item.id === id);
      return record
        ? {
            label: "Parent",
            title: record.name,
            subtitle: record.parentId,
            backHref: "/list/parents",
            record,
          }
        : null;
    }
    case "subjects": {
      const record = subjectsData.find((item) => item.id === id);
      return record
        ? {
            label: "Subject",
            title: record.name,
            subtitle: record.subjectId,
            backHref: "/list/subjects",
            record,
          }
        : null;
    }
    case "classes": {
      const record = classesData.find((item) => item.id === id);
      return record
        ? {
            label: "Class",
            title: `Class ${record.name}`,
            subtitle: record.classId,
            backHref: "/list/classes",
            record,
          }
        : null;
    }
    case "lessons": {
      const record = lessonsData.find((item) => item.id === id);
      return record
        ? {
            label: "Lesson",
            title: record.subject,
            subtitle: record.lessonId,
            backHref: "/list/lessons",
            record,
          }
        : null;
    }
    case "exams": {
      const record = examsData.find((item) => item.id === id);
      return record
        ? {
            label: "Exam",
            title: `${record.subject} exam`,
            subtitle: record.examId,
            backHref: "/list/exams",
            record,
          }
        : null;
    }
    case "assignments": {
      const record = assignmentsData.find((item) => item.id === id);
      return record
        ? {
            label: "Assignment",
            title: record.title,
            subtitle: record.assignmentId,
            backHref: "/list/assignments",
            record,
          }
        : null;
    }
    case "events": {
      const record = eventsData.find((item) => item.id === id);
      return record
        ? {
            label: "Event",
            title: record.title,
            subtitle: record.eventId,
            backHref: "/list/events",
            record,
          }
        : null;
    }
  }
};

export default async function ListRecordDetailsPage({ params }: PageProps) {
  const { entity, id: rawId } = await params;
  const id = Number(rawId);

  if (!isDetailEntity(entity) || !Number.isSafeInteger(id) || id < 1) {
    notFound();
  }

  const pageData = findRecord(entity, id);
  if (!pageData) {
    notFound();
  }

  return <RecordDetails {...pageData} />;
}
