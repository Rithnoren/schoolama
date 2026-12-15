import { z } from "zod";
import { accountCredentialsSchema } from "@/lib/schemas/accountCredentials";

export const parentFormSchema = accountCredentialsSchema.extend({
  firstName: z.string().trim().min(1, "First name is required.").max(100),
  lastName: z.string().trim().min(1, "Surname is required.").max(100),
  name: z.string().optional(),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z.string().trim().min(7, "Phone number must be at least 7 characters.")
    .max(25, "Phone number must be 25 characters or fewer.")
    .regex(/^[0-9+().\-\s]+$/, "Enter a valid phone number."),
  address: z.string().trim().min(5, "Address must be at least 5 characters."),
  studentIds: z.array(z.uuid()),
  mustChangePassword: z.boolean().default(false),
});

export const parentEditFormSchema = parentFormSchema.extend({
  password: z.preprocess(
    (value) => value === "" ? undefined : value,
    accountCredentialsSchema.shape.password.optional(),
  ),
});

export type ParentFormValues = z.output<typeof parentEditFormSchema>;
export type ParentFormInput = z.input<typeof parentEditFormSchema>;
