import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import pg from "pg";

const baseUrl = process.env.API_TEST_URL;
if (!baseUrl || !process.env.DATABASE_URL) {
  throw new Error("Set API_TEST_URL and DATABASE_URL to a disposable development database.");
}

async function request(path, method = "GET", body) {
  const response = await fetch(new URL(path, baseUrl), {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return {
    status: response.status,
    body: response.status === 204 ? undefined : await response.json(),
  };
}

test("student and teacher profiles persist with class constraints", async () => {
  const token = randomUUID();
  const teacherCode = `teacher-${token}`;
  const studentCode = `student-${token}`;
  const subject = `subject-${token}`;
  const className = `class-${token}`;
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const gradeAlreadyExists = (await pool.query("SELECT id FROM grades WHERE level = $1", [7])).rowCount > 0;
  const teacher = {
    teacherId: teacherCode,
    name: "Test Teacher",
    sex: "female",
    dateOfBirth: "1990-01-01",
    email: `${token}@teacher.example.test`,
    phone: "123456789",
    address: "Test address",
    subjects: [subject],
    classes: [],
  };
  let teacherId;
  let studentId;

  try {
    const invalid = await request("/api/teachers", "POST", { ...teacher, sex: "invalid" });
    assert.equal(invalid.status, 400);
    const wrongContentType = await fetch(new URL("/api/teachers", baseUrl), {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: JSON.stringify(teacher),
    });
    assert.equal(wrongContentType.status, 415);
    const createdTeacher = await request("/api/teachers", "POST", teacher);
    assert.equal(createdTeacher.status, 201);
    teacherId = createdTeacher.body.id;
    assert.equal(teacherId[14], "7");
    assert.deepEqual(createdTeacher.body.subjects, [subject]);
    assert.equal((await request("/api/teachers", "POST", teacher)).status, 409);

    const student = {
      studentId: studentCode,
      name: "Test Student",
      sex: "intersex",
      dateOfBirth: "2010-02-01",
      email: `${token}@student.example.test`,
      phone: "123456789",
      address: "Test address",
      grade: "7",
      className,
      classCapacity: 1,
      supervisorId: teacherId,
    };
    const noDetails = await request("/api/students", "POST", {
      ...student, classCapacity: undefined, supervisorId: undefined,
    });
    assert.equal(noDetails.status, 400);
    const createdStudent = await request("/api/students", "POST", student);
    assert.equal(createdStudent.status, 201);
    studentId = createdStudent.body.id;
    assert.equal(studentId[14], "7");
    assert.equal(createdStudent.body.className, className);
    assert.equal((await request(`/api/students/${studentId}`)).body.studentId, studentCode);
    const updated = await request(`/api/students/${studentId}`, "PUT", {
      ...student, name: "Updated Student", classCapacity: undefined, supervisorId: undefined,
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.name, "Updated Student");
    const full = await request("/api/students", "POST", {
      ...student, studentId: `${studentCode}-2`, email: `other-${student.email}`,
    });
    assert.equal(full.status, 409);
    const updatedTeacher = await request(`/api/teachers/${teacherId}`, "PUT", {
      ...teacher, classes: [className],
    });
    assert.equal(updatedTeacher.status, 200);
    assert.deepEqual(updatedTeacher.body.classes, [className]);
    const invalidUpdate = await request(`/api/teachers/${teacherId}`, "PUT", {
      ...teacher, name: "Should Roll Back", classes: ["missing-class"],
    });
    assert.equal(invalidUpdate.status, 400);
    assert.equal((await request(`/api/teachers/${teacherId}`)).body.name, teacher.name);
    assert.equal((await request(`/api/teachers/${teacherId}`, "DELETE")).status, 409);
    assert.equal((await request(`/api/students/${studentId}`, "DELETE")).status, 204);
    studentId = undefined;
  } finally {
    if (studentId) await pool.query("DELETE FROM students WHERE id = $1", [studentId]);
    await pool.query("DELETE FROM classes WHERE name = $1", [className]);
    if (teacherId) await pool.query("DELETE FROM teachers WHERE id = $1", [teacherId]);
    await pool.query("DELETE FROM subjects WHERE name = $1", [subject]);
    if (!gradeAlreadyExists) {
      await pool.query('DELETE FROM grades WHERE level = $1 AND NOT EXISTS (SELECT 1 FROM classes WHERE "gradeId" = grades.id)', [7]);
    }
    await pool.end();
  }
});
