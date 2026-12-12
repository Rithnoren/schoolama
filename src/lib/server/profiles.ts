import "server-only";
import { z } from "zod";
import type { PoolClient } from "pg";
import type { Student } from "@/modules/students/types";
import type { Teacher } from "@/modules/teachers/types";
import { getPool, RequestError, transaction } from "./database";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(200),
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
});

export const teacherInputSchema = profileSchema.extend({
  teacherId: z.string().trim().min(1).max(100),
  subjects: z.array(z.string().trim().min(1).max(100)).max(100),
  classes: z.array(z.string().trim().min(1).max(100)).max(100),
});

type StudentInput = z.output<typeof studentInputSchema>;
type TeacherInput = z.output<typeof teacherInputSchema>;

async function newId(client: PoolClient) {
  const result = await client.query<{ id: string }>("SELECT uuidv7() AS id");
  return result.rows[0].id;
}

const studentsQuery = `
  SELECT s.id, s."studentId", s.name, s.sex,
         to_char(s.birthday, 'YYYY-MM-DD') AS "dateOfBirth",
         COALESCE(s.photo, '') AS photo, s.email, g.level::text AS grade, c.name AS "className",
         s.phone, s.address
  FROM students s JOIN classes c ON c.id = s."classId"
  JOIN grades g ON g.id = c."gradeId"`;

const teachersQuery = `
  SELECT t.id, t."teacherId", t.name, t.sex,
         to_char(t.birthday, 'YYYY-MM-DD') AS "dateOfBirth",
         t.email, COALESCE(t.photo, '') AS photo, t.phone, t.address,
         ARRAY(SELECT s.name FROM teacher_subjects ts
               JOIN subjects s ON s.id = ts."subjectId"
               WHERE ts."teacherId" = t.id ORDER BY s.name) AS subjects,
         ARRAY(SELECT c.name FROM teacher_classes tc
               JOIN classes c ON c.id = tc."classId"
               WHERE tc."teacherId" = t.id ORDER BY c.name) AS classes
  FROM teachers t`;

export async function listStudents() {
  return (await getPool().query<Student>(`${studentsQuery} ORDER BY s.name, s.id`)).rows;
}

export async function getStudent(id: string) {
  return (await getPool().query<Student>(`${studentsQuery} WHERE s.id = $1`, [id])).rows[0] ?? null;
}

export async function listTeachers() {
  return (await getPool().query<Teacher>(`${teachersQuery} ORDER BY t.name, t.id`)).rows;
}

export async function getTeacher(id: string) {
  return (await getPool().query<Teacher>(`${teachersQuery} WHERE t.id = $1`, [id])).rows[0] ?? null;
}

async function findOrCreateClass(client: PoolClient, input: StudentInput) {
  const grade = Number(input.grade);
  const existing = await client.query<{ id: string; level: number; capacity: number }>(
    `SELECT c.id, g.level, c.capacity FROM classes c
     JOIN grades g ON g.id = c."gradeId" WHERE c.name = $1 FOR UPDATE OF c`,
    [input.className],
  );
  if (existing.rows[0]) {
    if (existing.rows[0].level !== grade) {
      throw new RequestError("The class belongs to a different grade.", 400);
    }
    return existing.rows[0];
  }
  if (!input.classCapacity || !input.supervisorId) {
    throw new RequestError("A new class needs a capacity and supervising teacher.", 400);
  }
  const supervisor = await client.query("SELECT id FROM teachers WHERE id = $1", [input.supervisorId]);
  if (!supervisor.rowCount) throw new RequestError("Supervising teacher not found.", 400);
  const supervisedClass = await client.query('SELECT id FROM classes WHERE "supervisorId" = $1', [input.supervisorId]);
  if (supervisedClass.rowCount) {
    throw new RequestError("This teacher already supervises a class.", 409);
  }
  await client.query(
    `INSERT INTO grades (id, level, "createdAt", "updatedAt")
     VALUES ($1, $2, now(), now()) ON CONFLICT (level) DO NOTHING`,
    [await newId(client), grade],
  );
  const gradeRow = await client.query<{ id: string }>("SELECT id FROM grades WHERE level = $1", [grade]);
  const id = await newId(client);
  await client.query(
    `INSERT INTO classes (id, name, capacity, "gradeId", "supervisorId", "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, now(), now())`,
    [id, input.className, input.classCapacity, gradeRow.rows[0].id, input.supervisorId],
  );
  return { id, level: grade, capacity: input.classCapacity };
}

export async function saveStudent(input: StudentInput, id?: string) {
  return transaction(async (client) => {
    const studentId = id ?? await newId(client);
    if (id) {
      const current = await client.query("SELECT id FROM students WHERE id = $1", [id]);
      if (!current.rowCount) throw new RequestError("Student not found.", 404);
    }
    const targetClass = await findOrCreateClass(client, input);
    const count = await client.query<{ count: string }>(
      `SELECT count(*) FROM students WHERE "classId" = $1 AND id <> $2`,
      [targetClass.id, studentId],
    );
    if (Number(count.rows[0].count) >= targetClass.capacity) {
      throw new RequestError("This class is full.", 409);
    }
    const values = [
      studentId, input.studentId, input.name, input.sex, input.dateOfBirth,
      input.email, input.phone, input.address, input.photo || null, targetClass.id,
    ];
    if (id) {
      await client.query(
        `UPDATE students SET "studentId"=$2, name=$3, sex=$4, birthday=$5,
         email=$6, phone=$7, address=$8, photo=$9, "classId"=$10, "updatedAt"=now()
         WHERE id=$1`, values,
      );
    } else {
      await client.query(
        `INSERT INTO students (id, "studentId", name, sex, birthday, email, phone,
         address, photo, "classId", "createdAt", "updatedAt")
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,now(),now())`, values,
      );
    }
    const saved = await client.query<Student>(`${studentsQuery} WHERE s.id = $1`, [studentId]);
    if (!saved.rows[0]) throw new Error("Saved student could not be read.");
    return saved.rows[0];
  });
}

export async function saveTeacher(input: TeacherInput, id?: string) {
  return transaction(async (client) => {
    const teacherId = id ?? await newId(client);
    const values = [
      teacherId, input.teacherId, input.name, input.sex, input.dateOfBirth,
      input.email, input.phone, input.address, input.photo || null,
    ];
    if (id) {
      const updated = await client.query(
        `UPDATE teachers SET "teacherId"=$2, name=$3, sex=$4, birthday=$5,
         email=$6, phone=$7, address=$8, photo=$9, "updatedAt"=now() WHERE id=$1`, values,
      );
      if (!updated.rowCount) throw new RequestError("Teacher not found.", 404);
    } else {
      await client.query(
        `INSERT INTO teachers (id, "teacherId", name, sex, birthday, email, phone,
         address, photo, "createdAt", "updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,now(),now())`,
        values,
      );
    }
    await client.query('DELETE FROM teacher_subjects WHERE "teacherId" = $1', [teacherId]);
    for (const name of new Set(input.subjects)) {
      await client.query(
        `INSERT INTO subjects (id, name, "createdAt", "updatedAt")
         VALUES ($1, $2, now(), now()) ON CONFLICT (name) DO NOTHING`,
        [await newId(client), name],
      );
      await client.query(
        `INSERT INTO teacher_subjects ("teacherId", "subjectId")
         SELECT $1, id FROM subjects WHERE name = $2`, [teacherId, name],
      );
    }
    await client.query('DELETE FROM teacher_classes WHERE "teacherId" = $1', [teacherId]);
    for (const name of new Set(input.classes)) {
      const result = await client.query<{ id: string }>("SELECT id FROM classes WHERE name = $1", [name]);
      if (!result.rows[0]) {
        throw new RequestError(`Class "${name}" does not exist. Create it with a grade, capacity and supervisor first.`, 400);
      }
      await client.query(
        'INSERT INTO teacher_classes ("teacherId", "classId") VALUES ($1, $2)',
        [teacherId, result.rows[0].id],
      );
    }
    const saved = await client.query<Teacher>(`${teachersQuery} WHERE t.id = $1`, [teacherId]);
    if (!saved.rows[0]) throw new Error("Saved teacher could not be read.");
    return saved.rows[0];
  });
}

export async function deleteProfile(table: "students" | "teachers", id: string) {
  const result = await getPool().query(`DELETE FROM ${table} WHERE id = $1`, [id]);
  if (!result.rowCount) throw new RequestError("Record not found.", 404);
}
