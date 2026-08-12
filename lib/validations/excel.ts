import { z } from "zod";

export const REQUIRED_HEADERS = ["EnrollmentNo", "FullName", "Grade", "Contact"];
export const OPTIONAL_HEADERS = ["BloodGroup"];

export const StudentExcelRowSchema = z.object({
  EnrollmentNo: z.coerce.string().min(1, "EnrollmentNo cannot be empty"),
  FullName: z.coerce.string().min(1, "FullName cannot be empty"),
  Grade: z.coerce.string().min(1, "Grade cannot be empty"),
  Contact: z.coerce.string().regex(/^\d{10}$/, "Contact must be exactly a 10-digit number"),
  BloodGroup: z.coerce
    .string()
    .optional()
    .transform((val) => {
      if (!val || val.trim() === "") return null;
      return val.trim();
    }),
});

export type StudentExcelRow = z.infer<typeof StudentExcelRowSchema>;