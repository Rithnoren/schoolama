import type { Sex } from "@/lib/schemas/personalDetails";

export type Teacher = {
  id: string;
  teacherId: string;
  username?: string;
  name: string;
  firstName?: string;
  lastName?: string;
  sex?: Sex;
  dateOfBirth?: string;
  email?: string;
  photo?: string;
  phone: string;
  subjects: string[];
  classes: string[];
  address: string;
};
