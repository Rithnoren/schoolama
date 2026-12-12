import { z } from "zod";

const sexValues = ["female", "male", "intersex", "prefer_not_to_say"] as const;

export const sexOptions = [
  { label: "Female", value: "female" },
  { label: "Male", value: "male" },
  { label: "Intersex", value: "intersex" },
  { label: "Prefer not to say", value: "prefer_not_to_say" },
] as const;

export const sexSchema = z.enum(sexValues);

const todayAsDateInputValue = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const personalDetailsSchema = z.object({
  sex: z.union([z.literal(""), sexSchema]),
  dateOfBirth: z
    .string()
    .trim()
    .refine(
      (dateOfBirth) =>
        dateOfBirth === "" || z.iso.date().safeParse(dateOfBirth).success,
      "Enter a valid date of birth.",
    )
    .refine(
      (dateOfBirth) =>
        dateOfBirth === "" || dateOfBirth <= todayAsDateInputValue(),
      "Date of birth cannot be in the future.",
    ),
  photo: z
    .string()
    .max(3_000_000, "Profile images must be 2 MB or smaller.")
    .optional(),
});

export type Sex = z.output<typeof sexSchema>;
