import "dotenv/config";
import { db } from "./db";

const sampleCount = 10;

function uuid(group: number, index: number) {
  const suffix = (group * 100 + index + 1).toString(16).padStart(12, "0");
  return `00000000-0000-4000-8000-${suffix}`;
}

function sampleDate(index: number, dayOffset = 0) {
  const date = new Date(Date.UTC(2026, 0, 1 + index + dayOffset));
  return date.toISOString().slice(0, 10);
}

async function seed() {
  await db.transaction(async (tx) => {
    const adminUsers = [];
    const teachers = [];
    const students = [];
    const parents = [];
    const grades = [];
    const classes = [];
    const subjects = [];
    const lessons = [];
    const exams = [];
    const assignments = [];

    for (let index = 0; index < sampleCount; index++) {
      const number = index + 1;
      const userId = uuid(1, index);
      let user = await tx.orm.public.User.first({ id: userId });
      if (!user) {
        user = await tx.orm.public.User.create({
          id: userId,
          email: `admin${number}@sample.school`,
          passwordHash: "seed-only-not-for-login",
          role: "admin",
        });
      }
      adminUsers.push(user);

      const adminId = uuid(11, index);
      if (!(await tx.orm.public.Admin.first({ id: adminId }))) {
        await tx.orm.public.Admin.create({
          id: adminId,
          userId: user.id,
          name: `School Admin ${number}`,
        });
      }
    }

    for (let index = 0; index < sampleCount; index++) {
      const number = index + 1;
      const teacherUserId = uuid(2, index);
      let user = await tx.orm.public.User.first({ id: teacherUserId });
      if (!user) {
        user = await tx.orm.public.User.create({
          id: teacherUserId,
          email: `teacher${number}@sample.school`,
          passwordHash: "seed-only-not-for-login",
          role: "teacher",
        });
      }

      const teacherId = uuid(12, index);
      let teacher = await tx.orm.public.Teacher.first({ id: teacherId });
      if (!teacher) {
        teacher = await tx.orm.public.Teacher.create({
          id: teacherId,
          userId: user.id,
          teacherId: `TCH-${String(number).padStart(3, "0")}`,
          name: `Teacher ${number}`,
          sex: index % 2 === 0 ? "female" : "male",
          birthday: `${1980 + index}-0${(index % 9) + 1}-15`,
          email: `teacher${number}@sample.school`,
          phone: `+855 12 34 56 ${String(number).padStart(2, "0")}`,
          address: `${number} University Avenue, Phnom Penh`,
          photo: null,
        });
      }
      teachers.push(teacher);
    }

    for (let index = 0; index < sampleCount; index++) {
      const number = index + 1;
      const parentUserId = uuid(3, index);
      let user = await tx.orm.public.User.first({ id: parentUserId });
      if (!user) {
        user = await tx.orm.public.User.create({
          id: parentUserId,
          email: `parent${number}@sample.school`,
          passwordHash: "seed-only-not-for-login",
          role: "parent",
        });
      }

      const parentId = uuid(13, index);
      let parent = await tx.orm.public.Parent.first({ id: parentId });
      if (!parent) {
        parent = await tx.orm.public.Parent.create({
          id: parentId,
          userId: user.id,
          name: `Parent ${number}`,
          email: `parent-contact${number}@sample.school`,
          phone: `+855 17 45 67 ${String(number).padStart(2, "0")}`,
          address: `${number} Riverside Street, Phnom Penh`,
        });
      }
      parents.push(parent);
    }

    for (let index = 0; index < sampleCount; index++) {
      const gradeId = uuid(14, index);
      let grade = await tx.orm.public.Grade.first({ id: gradeId });
      if (!grade) {
        grade = await tx.orm.public.Grade.create({
          id: gradeId,
          level: index + 1,
        });
      }
      grades.push(grade);
    }

    for (let index = 0; index < sampleCount; index++) {
      const schoolClassId = uuid(15, index);
      let schoolClass = await tx.orm.public.Class.first({ id: schoolClassId });
      if (!schoolClass) {
        schoolClass = await tx.orm.public.Class.create({
          id: schoolClassId,
          name: `Grade ${index + 1} A`,
          capacity: 30,
          gradeId: grades[index].id,
          supervisorId: teachers[index].id,
        });
      }
      classes.push(schoolClass);
    }

    for (let index = 0; index < sampleCount; index++) {
      const number = index + 1;
      const studentUserId = uuid(4, index);
      let user = await tx.orm.public.User.first({ id: studentUserId });
      if (!user) {
        user = await tx.orm.public.User.create({
          id: studentUserId,
          email: `student${number}@sample.school`,
          passwordHash: "seed-only-not-for-login",
          role: "student",
        });
      }

      const studentId = uuid(16, index);
      let student = await tx.orm.public.Student.first({ id: studentId });
      if (!student) {
        student = await tx.orm.public.Student.create({
          id: studentId,
          userId: user.id,
          studentId: `STU-${String(number).padStart(3, "0")}`,
          name: `Student ${number}`,
          sex: index % 3 === 0 ? "intersex" : index % 2 === 0 ? "female" : "male",
          birthday: `201${index}-0${(index % 9) + 1}-10`,
          email: `student${number}@sample.school`,
          phone: `+855 10 23 45 ${String(number).padStart(2, "0")}`,
          address: `${number} Norodom Boulevard, Phnom Penh`,
          photo: null,
          classId: classes[index].id,
        });
      }
      students.push(student);

      const studentParent = await tx.orm.public.StudentParent
        .where({ studentId: student.id, parentId: parents[index].id })
        .first();
      if (!studentParent) {
        await tx.orm.public.StudentParent.create({
          studentId: student.id,
          parentId: parents[index].id,
        });
      }
    }

    const subjectNames = [
      "Mathematics",
      "Khmer Language",
      "English",
      "Science",
      "History",
      "Geography",
      "Computer Science",
      "Art",
      "Physical Education",
      "Music",
    ];

    for (let index = 0; index < sampleCount; index++) {
      const subjectId = uuid(17, index);
      let subject = await tx.orm.public.Subject.first({ id: subjectId });
      if (!subject) {
        subject = await tx.orm.public.Subject.create({
          id: subjectId,
          name: subjectNames[index],
        });
      }
      subjects.push(subject);

      if (
        !(await tx.orm.public.TeacherSubject
          .where({ teacherId: teachers[index].id, subjectId: subject.id })
          .first())
      ) {
        await tx.orm.public.TeacherSubject.create({
          teacherId: teachers[index].id,
          subjectId: subject.id,
        });
      }

      if (
        !(await tx.orm.public.TeacherClass
          .where({ teacherId: teachers[index].id, classId: classes[index].id })
          .first())
      ) {
        await tx.orm.public.TeacherClass.create({
          teacherId: teachers[index].id,
          classId: classes[index].id,
        });
      }
    }

    const days = ["mon", "tue", "wed", "thu", "fri"] as const;
    const attendanceStatuses = ["present", "absent", "late"] as const;

    for (let index = 0; index < sampleCount; index++) {
      const lessonId = uuid(18, index);
      let lesson = await tx.orm.public.Lesson.first({ id: lessonId });
      if (!lesson) {
        lesson = await tx.orm.public.Lesson.create({
          id: lessonId,
          name: `${subjectNames[index]} Lesson ${index + 1}`,
          day: days[index % days.length],
          startTime: `0${8 + (index % 3)}:00:00`,
          endTime: `0${9 + (index % 3)}:00:00`,
          subjectId: subjects[index].id,
          teacherId: teachers[index].id,
          classId: classes[index].id,
        });
      }
      lessons.push(lesson);

      const examId = uuid(19, index);
      let exam = await tx.orm.public.Exam.first({ id: examId });
      if (!exam) {
        exam = await tx.orm.public.Exam.create({
          id: examId,
          title: `${subjectNames[index]} Exam ${index + 1}`,
          date: sampleDate(index, 30),
          lessonId: lesson.id,
        });
      }
      exams.push(exam);

      const assignmentId = uuid(20, index);
      let assignment = await tx.orm.public.Assignment.first({ id: assignmentId });
      if (!assignment) {
        assignment = await tx.orm.public.Assignment.create({
          id: assignmentId,
          title: `${subjectNames[index]} Assignment ${index + 1}`,
          dueDate: sampleDate(index, 20),
          lessonId: lesson.id,
        });
      }
      assignments.push(assignment);

      const isExamResult = index < 5;
      const resultId = uuid(21, index);
      if (!(await tx.orm.public.Result.first({ id: resultId }))) {
        await tx.orm.public.Result.create({
          id: resultId,
          score: (70 + index * 2).toFixed(2),
          studentId: students[index].id,
          examId: isExamResult ? exam.id : null,
          assignmentId: isExamResult ? null : assignment.id,
        });
      }

      const attendanceId = uuid(22, index);
      if (!(await tx.orm.public.Attendance.first({ id: attendanceId }))) {
        await tx.orm.public.Attendance.create({
          id: attendanceId,
          date: sampleDate(index, 10),
          status: attendanceStatuses[index % attendanceStatuses.length],
          studentId: students[index].id,
          lessonId: lesson.id,
        });
      }

      const announcementId = uuid(23, index);
      if (!(await tx.orm.public.Announcement.first({ id: announcementId }))) {
        await tx.orm.public.Announcement.create({
          id: announcementId,
          title: `Announcement ${index + 1}`,
          description: `Important school update for Grade ${index + 1}.`,
          date: sampleDate(index, 15),
          classId: index === sampleCount - 1 ? null : classes[index].id,
        });
      }

      const eventId = uuid(24, index);
      if (!(await tx.orm.public.Event.first({ id: eventId }))) {
        const startTime = new Date(Date.UTC(2026, 1, index + 1, 9, 0, 0));
        await tx.orm.public.Event.create({
          id: eventId,
          title: `School Event ${index + 1}`,
          description: `Sample event for Grade ${index + 1}.`,
          startTime,
          endTime: new Date(startTime.getTime() + 60 * 60 * 1000),
          classId: index === sampleCount - 1 ? null : classes[index].id,
        });
      }
    }
  });

  console.log("Seed completed: 10 sample records per model (40 linked users).");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
