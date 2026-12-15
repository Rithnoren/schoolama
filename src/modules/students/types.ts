import type { Sex } from "@/lib/schemas/personalDetails";

export type Student = {
  id: string;
  studentId: string;
  username?: string;
  name: string;
  firstName?: string;
  lastName?: string;
  sex?: Sex;
  dateOfBirth?: string;
  photo?: string;
  email: string;
  grade: string;
  className: string;
  phone: string;
  address: string;
};
