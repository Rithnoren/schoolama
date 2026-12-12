import { z } from "zod";
import { personalDetailsSchema } from "@/lib/schemas/personalDetails";

const commaSeparatedList = (itemName: string, required = true) =>
  z
    .string()
    .transform((value) =>
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    )
    .refine((items) => !required || items.length > 0, `Enter at least one ${itemName}.`);

const teacherFormBaseSchema = personalDetailsSchema
  .extend({
    teacherId: z.string().trim().min(1, "Teacher ID is required."),
    name: z.string().trim().min(2, "Name must be at least 2 characters."),
    email: z.string().trim().email("Enter a valid email address."),
    phone: z
      .string()
      .trim()
      .min(7, "Phone number must be at least 7 characters.")
      .max(25, "Phone number must be 25 characters or fewer.")
      .regex(/^[0-9+().\-\s]+$/, "Enter a valid phone number."),
    subjects: commaSeparatedList("subject"),
    classes: commaSeparatedList("class", false),
    address: z.string().trim().min(5, "Address must be at least 5 characters."),
  });

export const teacherFormSchema = teacherFormBaseSchema.superRefine(
  (values, context) => {
    if (values.sex === "") {
      context.addIssue({
        code: "custom",
        path: ["sex"],
        message: "Select a sex.",
      });
    }
    if (values.dateOfBirth === "") {
      context.addIssue({
        code: "custom",
        path: ["dateOfBirth"],
        message: "Date of birth is required.",
      });
    }
  },
);

export const teacherEditFormSchema = teacherFormSchema;

export type TeacherFormValues = z.output<typeof teacherEditFormSchema>;
export type TeacherFormInput = z.input<typeof teacherEditFormSchema>;
