import { z } from "zod";
import { personalDetailsSchema } from "@/lib/schemas/personalDetails";
import { accountCredentialsSchema } from "@/lib/schemas/accountCredentials";

const studentFormBaseSchema = personalDetailsSchema
  .extend({
    studentId: z.string().trim().min(1, "Student ID is required."),
    firstName: z.string().trim().min(1, "First name is required.").max(100),
    lastName: z.string().trim().min(1, "Surname is required.").max(100),
    name: z.string().optional(),
    email: z.string().trim().email("Enter a valid email address."),
    grade: z
      .string()
      .trim()
      .regex(/^[1-9]\d{0,3}$/, "Enter a valid grade."),
    className: z.string().trim().min(1, "Class is required."),
    classCapacity: z.string().trim().refine(
      (value) => value === "" || (/^[1-9]\d*$/.test(value) && Number(value) <= 10000),
      "Enter a valid class capacity.",
    ),
    supervisorId: z.string(),
    phone: z
      .string()
      .trim()
      .min(7, "Phone number must be at least 7 characters.")
      .max(25, "Phone number must be 25 characters or fewer.")
      .regex(/^[0-9+().\-\s]+$/, "Enter a valid phone number."),
    address: z.string().trim().min(5, "Address must be at least 5 characters."),
  });

export const studentFormSchema = studentFormBaseSchema
  .merge(accountCredentialsSchema)
  .extend({ mustChangePassword: z.boolean().default(false) })
  .superRefine(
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

export const studentEditFormSchema = studentFormBaseSchema.merge(
  accountCredentialsSchema.partial().extend({
    mustChangePassword: z.boolean().default(false),
    password: z.preprocess(
      (value) => value === "" ? undefined : value,
      accountCredentialsSchema.shape.password.optional(),
    ),
  }),
).superRefine((values, context) => {
  if (values.sex === "") {
    context.addIssue({ code: "custom", path: ["sex"], message: "Select a sex." });
  }
  if (values.dateOfBirth === "") {
    context.addIssue({ code: "custom", path: ["dateOfBirth"], message: "Date of birth is required." });
  }
});

export type StudentFormValues = z.output<typeof studentEditFormSchema>;
export type StudentFormInput = z.input<typeof studentEditFormSchema>;
