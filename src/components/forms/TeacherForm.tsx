"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { z } from "zod";
import InputField from "@/components/InputField";
import ProfileImageField from "@/components/ProfileImageField";
import SelectField from "@/components/SelectField";
import { accountCredentialsSchema } from "@/lib/schemas/accountCredentials";
import {
  personalDetailsSchema,
  sexOptions,
} from "@/lib/schemas/personalDetails";

const commaSeparatedList = (itemName: string) =>
  z
    .string()
    .transform((value) =>
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    )
    .refine((items) => items.length > 0, `Enter at least one ${itemName}.`);

const teacherFormBaseSchema = accountCredentialsSchema
  .extend(personalDetailsSchema.shape)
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
    classes: commaSeparatedList("class"),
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
export const teacherEditFormSchema = teacherFormBaseSchema.extend({
  username: z.string(),
  password: z.string(),
});

export type TeacherFormValues = z.output<typeof teacherEditFormSchema>;
type TeacherFormInput = z.input<typeof teacherEditFormSchema>;
type TeacherFormDefaults = Partial<Omit<TeacherFormValues, "password">>;
type TeacherFormMode = "create" | "edit";

type TeacherFormProps = {
  mode?: TeacherFormMode;
  defaultValues?: TeacherFormDefaults;
  onSubmit: SubmitHandler<TeacherFormValues>;
  onDirtyChange?: (isDirty: boolean) => void;
};

export default function TeacherForm({
  mode = "create",
  defaultValues,
  onSubmit,
  onDirtyChange,
}: TeacherFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<TeacherFormInput, unknown, TeacherFormValues>({
    resolver: zodResolver(
      mode === "edit" ? teacherEditFormSchema : teacherFormSchema,
    ),
    defaultValues: {
      username: defaultValues?.username ?? "",
      password: "",
      teacherId: defaultValues?.teacherId ?? "",
      name: defaultValues?.name ?? "",
      sex: defaultValues?.sex ?? "",
      dateOfBirth: defaultValues?.dateOfBirth ?? "",
      email: defaultValues?.email ?? "",
      phone: defaultValues?.phone ?? "",
      subjects: defaultValues?.subjects?.join(", ") ?? "",
      classes: defaultValues?.classes?.join(", ") ?? "",
      address: defaultValues?.address ?? "",
      photo: defaultValues?.photo ?? "",
    },
  });
  const [isReadingPhoto, setIsReadingPhoto] = useState(false);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-4 sm:grid-cols-2"
      noValidate
    >
      <div className="sm:col-span-2">
        <ProfileImageField
          initialValue={defaultValues?.photo}
          onChange={(photo) =>
            setValue("photo", photo, { shouldDirty: true })
          }
          onLoadingChange={setIsReadingPhoto}
        />
      </div>
      <InputField
        label="Teacher ID"
        registration={register("teacherId")}
        error={errors.teacherId?.message}
          autoComplete="off"
      />

      <InputField
        label="Full name"
        registration={register("name")}
        error={errors.name?.message}
          autoComplete="name"
      />

      <SelectField
        label="Sex"
        registration={register("sex")}
        options={sexOptions}
        placeholder="Select sex"
        error={errors.sex?.message}
      />
      <InputField
        label="Date of birth"
        registration={register("dateOfBirth")}
        error={errors.dateOfBirth?.message}
        type="date"
      />

      {mode === "create" && (
        <>
          <InputField
            label="Username"
            registration={register("username")}
            error={errors.username?.message}
            autoComplete="username"
          />
          <InputField
            label="Password"
            registration={register("password")}
            error={errors.password?.message}
            type="password"
            autoComplete="new-password"
          />
        </>
      )}

      <InputField
        label="Email"
        registration={register("email")}
        error={errors.email?.message}
          type="email"
          autoComplete="email"
      />

      <InputField
        label="Phone"
        registration={register("phone")}
        error={errors.phone?.message}
          type="tel"
          autoComplete="tel"
      />

      <InputField
        label="Subjects"
        registration={register("subjects")}
        error={errors.subjects?.message}
        helperText="Separate multiple subjects with commas."
          placeholder="Math, Science"
      />

      <InputField
        label="Classes"
        registration={register("classes")}
        error={errors.classes?.message}
        helperText="Separate multiple classes with commas."
          placeholder="5A, 4B"
      />

      <div className="sm:col-span-2">
        <InputField
          label="Address"
          registration={register("address")}
          error={errors.address?.message}
          autoComplete="street-address"
          multiline
        />
      </div>

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={isSubmitting || isReadingPhoto}
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isReadingPhoto
            ? "Loading image..."
            : isSubmitting
              ? mode === "edit"
                ? "Saving..."
                : "Adding..."
              : mode === "edit"
                ? "Save changes"
                : "Add teacher"}
        </button>
      </div>
    </form>
  );
}