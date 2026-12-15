import "server-only";
import { clerkClient } from "@clerk/nextjs/server";
import { z } from "zod";
import type { Student } from "@/modules/students/types";
import type { Teacher } from "@/modules/teachers/types";
import type { Parent } from "@/modules/parents/types";
import { db } from "@/prisma/db";
import { createClerkUser, deleteClerkUser } from "./users";
import { RequestError } from "./errors";

const profileSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  sex: z.enum(["male", "female", "intersex", "prefer_not_to_say"]),
  dateOfBirth: z.iso.date().refine((date) => date <= new Date().toISOString().slice(0, 10)),
  email: z.email().max(254),
  phone: z.string().trim().min(7).max(25).regex(/^[0-9+().\-\s]+$/),
  address: z.string().trim().min(5).max(1000),
  photo: z.string().max(3_000_000).optional(),
});

export const studentInputSchema = profileSchema.extend({
  studentId: z.string().trim().min(1).max(100),
  grade: z.string().regex(/^[1-9]\d{0,3}$/),
  className: z.string().trim().min(1).max(100),
  classCapacity: z.coerce.number().int().positive().max(10000).optional(),
  supervisorId: z.string().uuid().optional().or(z.literal("")),
  password: z.string().min(8).max(128).optional(),
  mustChangePassword: z.boolean().default(false),
});

export const teacherInputSchema = profileSchema.extend({
  teacherId: z.string().trim().min(1).max(100),
  subjects: z.array(z.string().trim().min(1).max(100)).max(100),
  classes: z.array(z.string().trim().min(1).max(100)).max(100),
  password: z.string().min(8).max(128).optional(),
  mustChangePassword: z.boolean().default(false),
});

export const parentInputSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.email().max(254),
  phone: z.string().trim().min(7).max(25).regex(/^[0-9+().\-\s]+$/),
  address: z.string().trim().min(5).max(1000),
  studentIds: z.array(z.uuid()).max(100),
  password: z.string().min(8).max(128).optional(),
  mustChangePassword: z.boolean().default(false),
});

type StudentInput = z.output<typeof studentInputSchema>;
type TeacherInput = z.output<typeof teacherInputSchema>;
type ParentInput = z.output<typeof parentInputSchema>;

type DatabaseClient = Pick<typeof db, "orm">;

function studentQuery(client: DatabaseClient) {
  return client.orm.public.Student
    .select(
      "id",
      "studentId",
      "name",
      "firstName",
      "lastName",
      "sex",
      "birthday",
      "photo",
      "email",
      "phone",
      "address",
    )
    .include("class", (schoolClass) =>
      schoolClass
        .select("name")
        .include("grade", (grade) => grade.select("level")),
    )
    .include("user", (user) => user.select("username"))
    .orderBy((student) => student.name.asc())
    .orderBy((student) => student.id.asc());
}

function teacherQuery(client: DatabaseClient) {
  return client.orm.public.Teacher
    .select(
      "id",
      "teacherId",
      "name",
      "firstName",
      "lastName",
      "sex",
      "birthday",
      "email",
      "photo",
      "phone",
      "address",
    )
    .include("subjects", (teacherSubjects) =>
      teacherSubjects
        .include("subject", (subject) => subject.select("name"))
        .orderBy((teacherSubject) => teacherSubject.subject.name.asc()),
    )
    .include("classes", (teacherClasses) =>
      teacherClasses
        .include("class", (schoolClass) => schoolClass.select("name"))
        .orderBy((teacherClass) => teacherClass.class.name.asc()),
    )
    .include("user", (user) => user.select("username"))
    .orderBy((teacher) => teacher.name.asc())
    .orderBy((teacher) => teacher.id.asc());
}

export async function listStudents() {
  return (await studentQuery(db).all()).map(toStudent);
}

export async function getStudent(id: string) {
  const row = await studentQuery(db).where({ id }).first();
  return row ? toStudent(row) : null;
}

export async function listTeachers() {
  return (await teacherQuery(db).all()).map(toTeacher);
}

export async function getTeacher(id: string) {
  const row = await teacherQuery(db).where({ id }).first();
  return row ? toTeacher(row) : null;
}

function toStudent(row: Awaited<ReturnType<ReturnType<typeof studentQuery>["first"]>> & {}): Student {
  if (!row.class?.grade) throw new Error("Student class data could not be read.");
  return {
    id: row.id,
    studentId: row.studentId,
    username: row.user?.username ?? undefined,
    name: row.name,
    firstName: row.firstName ?? undefined,
    lastName: row.lastName ?? undefined,
    sex: row.sex,
    dateOfBirth: row.birthday,
    photo: row.photo ?? "",
    email: row.email,
    grade: String(row.class.grade.level),
    className: row.class.name,
    phone: row.phone,
    address: row.address,
  };
}

function toTeacher(row: NonNullable<Awaited<ReturnType<ReturnType<typeof teacherQuery>["first"]>>>): Teacher {
  const subjects = row.subjects.map(({ subject }) => {
    if (!subject) throw new Error("Teacher subject data could not be read.");
    return subject.name;
  });
  const classes = row.classes.map(({ class: schoolClass }) => {
    if (!schoolClass) throw new Error("Teacher class data could not be read.");
    return schoolClass.name;
  });

  return {
    id: row.id,
    teacherId: row.teacherId,
    username: row.user?.username ?? undefined,
    name: row.name,
    firstName: row.firstName ?? undefined,
    lastName: row.lastName ?? undefined,
    sex: row.sex,
    dateOfBirth: row.birthday,
    email: row.email,
    photo: row.photo ?? "",
    phone: row.phone,
    subjects,
    classes,
    address: row.address,
  };
}

export async function listParents(): Promise<Parent[]> {
  const rows = await db.orm.public.Parent
    .select("id", "name", "firstName", "lastName", "email", "phone", "address")
    .include("user", (user) => user.select("username"))
    .include("students", (studentParents) =>
      studentParents.include("student", (student) =>
        student.select("id", "name"),
      ),
    )
    .orderBy((parent) => parent.name.asc())
    .orderBy((parent) => parent.id.asc())
    .all();

  return rows.map((row) => ({
    id: row.id,
    username: row.user?.username ?? undefined,
    name: row.name,
    firstName: row.firstName ?? undefined,
    lastName: row.lastName ?? undefined,
    email: row.email,
    phone: row.phone,
    address: row.address,
    students: row.students
      .flatMap(({ student }) => student ? [{ id: student.id, name: student.name }] : [])
      .sort((a, b) => a.name.localeCompare(b.name)),
  }));
}

async function findOrCreateClass(client: DatabaseClient, input: StudentInput) {
  const grade = Number(input.grade);
  const existingClass = await client.orm.public.Class
    .where({ name: input.className })
    .forUpdate()
    .first();
  if (existingClass) {
    const existingGrade = await client.orm.public.Grade.first({ id: existingClass.gradeId });
    if (!existingGrade) throw new Error("The class grade could not be read.");
    if (existingGrade.level !== grade) {
      throw new RequestError("The class belongs to a different grade.", 400);
    }
    return {
      id: existingClass.id,
      level: existingGrade.level,
      capacity: existingClass.capacity,
    };
  }

  if (!input.classCapacity || !input.supervisorId) {
    throw new RequestError("A new class needs a capacity and supervising teacher.", 400);
  }

  const supervisor = await client.orm.public.Teacher.first({ id: input.supervisorId });
  if (!supervisor) throw new RequestError("Supervising teacher not found.", 400);

  const supervisedClass = await client.orm.public.Class
    .where({ supervisorId: input.supervisorId })
    .first();
  if (supervisedClass) {
    throw new RequestError("This teacher already supervises a class.", 409);
  }

  const targetGrade = await client.orm.public.Grade.upsert({
    create: { level: grade },
    update: { level: grade },
  });
  const schoolClass = await client.orm.public.Class.create({
    name: input.className,
    capacity: input.classCapacity,
    gradeId: targetGrade.id,
    supervisorId: input.supervisorId,
  });

  return { id: schoolClass.id, level: grade, capacity: input.classCapacity };
}

export async function saveStudent(input: StudentInput, id?: string) {
  if (!id && !input.password) {
    throw new RequestError("A login password is required for a new student.", 400);
  }
  const clerkUser = !id ? await createClerkUser(input.email, input.password!) : null;
  try {
    return await db.transaction(async (client) => {
      let userId: string | undefined;
      if (id) {
        const current = await client.orm.public.Student.first({ id });
        if (!current) throw new RequestError("Student not found.", 404);
        userId = current.userId ?? undefined;
        if (input.password && userId) {
          const linkedUser = await client.orm.public.User.first({ id: userId });
          if (!linkedUser?.clerkId) throw new RequestError("This student has no linked login account.", 400);
          const clerk = await clerkClient();
          await clerk.users.updateUser(linkedUser.clerkId, { password: input.password });
          await client.orm.public.User.where({ id: userId }).update({
            mustChangePassword: input.mustChangePassword,
          });
        }
      } else {
        const user = await client.orm.public.User.create({
          clerkId: clerkUser!.id,
          username: null,
          email: input.email,
          passwordHash: "clerk-managed",
          role: "student",
          mustChangePassword: input.mustChangePassword,
        });
        userId = user.id;
      }

      const targetClass = await findOrCreateClass(client, input);
      const classStudents = client.orm.public.Student.where({ classId: targetClass.id });
      const { count } = await (id
        ? classStudents.where((student) => student.id.neq(id))
        : classStudents
      ).aggregate((aggregate) => ({ count: aggregate.count() }));
      if (count >= targetClass.capacity) {
        throw new RequestError("This class is full.", 409);
      }

      const data = {
        userId,
        studentId: input.studentId,
        name: `${input.firstName} ${input.lastName}`,
        firstName: input.firstName,
        lastName: input.lastName,
        sex: input.sex,
        birthday: input.dateOfBirth,
        email: input.email,
        phone: input.phone,
        address: input.address,
        photo: input.photo || null,
        classId: targetClass.id,
      };
      const saved = id
        ? await client.orm.public.Student.where({ id }).update(data)
        : await client.orm.public.Student.create(data);
      if (!saved) {
        throw new RequestError("Student not found.", 404);
      }

      const row = await studentQuery(client).where({ id: saved.id }).first();
      if (!row) throw new Error("Saved student could not be read.");
      return toStudent(row);
    });
  } catch (error) {
    if (clerkUser) {
      try { await deleteClerkUser(clerkUser.id); }
      catch (cleanupError) { console.error("Failed to remove Clerk user after student error:", cleanupError); }
    }
    throw error;
  }
}

export async function saveTeacher(input: TeacherInput, id?: string) {
  if (!id && !input.password) {
    throw new RequestError("A login password is required for a new teacher.", 400);
  }
  const clerkUser = !id ? await createClerkUser(input.email, input.password!) : null;
  try {
    return await db.transaction(async (client) => {
      let userId: string | undefined;
      if (id) {
        const current = await client.orm.public.Teacher.first({ id });
        if (!current) throw new RequestError("Teacher not found.", 404);
        userId = current.userId ?? undefined;
        if (input.password && userId) {
          const linkedUser = await client.orm.public.User.first({ id: userId });
          if (!linkedUser?.clerkId) throw new RequestError("This teacher has no linked login account.", 400);
          const clerk = await clerkClient();
          await clerk.users.updateUser(linkedUser.clerkId, { password: input.password });
          await client.orm.public.User.where({ id: userId }).update({
            mustChangePassword: input.mustChangePassword,
          });
        }
      } else {
        const user = await client.orm.public.User.create({
          clerkId: clerkUser!.id,
          username: null,
          email: input.email,
          passwordHash: "clerk-managed",
          role: "teacher",
          mustChangePassword: input.mustChangePassword,
        });
        userId = user.id;
      }
      const data = {
        userId,
        teacherId: input.teacherId,
        name: `${input.firstName} ${input.lastName}`,
        firstName: input.firstName,
        lastName: input.lastName,
        sex: input.sex,
        birthday: input.dateOfBirth,
        email: input.email,
        phone: input.phone,
        address: input.address,
        photo: input.photo || null,
      };
      const teacher = id
        ? await client.orm.public.Teacher.where({ id }).update(data)
        : await client.orm.public.Teacher.create(data);
      if (!teacher) {
        throw new RequestError("Teacher not found.", 404);
      }

    await client.orm.public.TeacherSubject
      .where({ teacherId: teacher.id })
      .deleteAll();
    for (const name of new Set(input.subjects)) {
      const subject = await client.orm.public.Subject.upsert({
        create: { name },
        update: { name },
      });
      await client.orm.public.TeacherSubject.create({
        teacherId: teacher.id,
        subjectId: subject.id,
      });
    }

    await client.orm.public.TeacherClass
      .where({ teacherId: teacher.id })
      .deleteAll();
    for (const name of new Set(input.classes)) {
      const schoolClass = await client.orm.public.Class.where({ name }).first();
      if (!schoolClass) {
        throw new RequestError(`Class "${name}" does not exist. Create it with a grade, capacity and supervisor first.`, 400);
      }
      await client.orm.public.TeacherClass.create({
        teacherId: teacher.id,
        classId: schoolClass.id,
      });
    }

      const row = await teacherQuery(client).where({ id: teacher.id }).first();
      if (!row) throw new Error("Saved teacher could not be read.");
      return toTeacher(row);
    });
  } catch (error) {
    if (clerkUser) {
      try { await deleteClerkUser(clerkUser.id); }
      catch (cleanupError) { console.error("Failed to remove Clerk user after teacher error:", cleanupError); }
    }
    throw error;
  }
}

export async function saveParent(input: ParentInput, id?: string) {
  if (!id && !input.password) {
    throw new RequestError("A login password is required for a new parent.", 400);
  }
  const clerkUser = !id ? await createClerkUser(input.email, input.password!) : null;
  try {
    return await db.transaction(async (client) => {
      let userId: string;
      if (id) {
        const current = await client.orm.public.Parent.first({ id });
        if (!current) throw new RequestError("Parent not found.", 404);
        userId = current.userId;
        if (input.password) {
          const linkedUser = await client.orm.public.User.first({ id: userId });
          if (!linkedUser?.clerkId) throw new RequestError("This parent has no linked login account.", 400);
          const clerk = await clerkClient();
          await clerk.users.updateUser(linkedUser.clerkId, { password: input.password });
          await client.orm.public.User.where({ id: userId }).update({
            mustChangePassword: input.mustChangePassword,
          });
        }
      } else {
        const user = await client.orm.public.User.create({
          clerkId: clerkUser!.id,
          username: null,
          email: input.email,
          passwordHash: "clerk-managed",
          role: "parent",
          mustChangePassword: input.mustChangePassword,
        });
        userId = user.id;
      }
      const parentData = {
        userId,
        name: `${input.firstName} ${input.lastName}`,
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        phone: input.phone,
        address: input.address,
      };
      const parent = id
        ? await client.orm.public.Parent.where({ id }).update(parentData)
        : await client.orm.public.Parent.create(parentData);
      if (!parent) throw new RequestError("Parent not found.", 404);
      await client.orm.public.StudentParent.where({ parentId: parent.id }).deleteAll();
      for (const studentId of new Set(input.studentIds)) {
        const student = await client.orm.public.Student.first({ id: studentId });
        if (!student) throw new RequestError("Selected student not found.", 400);
        await client.orm.public.StudentParent.create({ parentId: parent.id, studentId });
      }
      return parent;
    });
  } catch (error) {
    if (clerkUser) {
      try { await deleteClerkUser(clerkUser.id); }
      catch (cleanupError) { console.error("Failed to remove Clerk user after parent error:", cleanupError); }
    }
    throw error;
  }
}

export async function deleteProfile(table: "students" | "teachers", id: string) {
  if (table === "students") {
    const deleted = await db.orm.public.Student.where({ id }).delete();
    if (!deleted) throw new RequestError("Record not found.", 404);
    return;
  }

  const deleted = await db.orm.public.Teacher.where({ id }).delete();
  if (!deleted) throw new RequestError("Record not found.", 404);
}
