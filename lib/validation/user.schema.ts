import { z } from "zod";
import { emailSchema } from "./shared/email.schema";

const passwordRegex = /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/;

export const userAddSchema = emailSchema.extend({
    fullName: z
        .string()
        .min(1, "Name is required")
        .min(2, "Name must be at least 2 characters"),
    phno: z
        .string()
        .min(10, "Phone number must be at least 10 digits")
        .regex(/^\d+$/, "Phone number must contain only digits"),
    password: z
        .string()
        .min(1, "Password is required")
        .min(8, "Password must be at least 8 characters")
        .regex(
            passwordRegex,
            "Password must include uppercase, lowercase, number, and special char"
        ),
    role: z.string().min(1, "Role is required"),
    status: z.enum(["ACTIVE", "INACTIVE", "PENDING"]).default("ACTIVE"),
});

export const userEditSchema = emailSchema.extend({
    fullName: z
        .string()
        .min(1, "Name is required")
        .min(2, "Name must be at least 2 characters"),
    phno: z
        .string()
        .min(10, "Phone number must be at least 10 digits")
        .regex(/^\d+$/, "Phone number must contain only digits"),
    role: z.string().min(1, "Role is required"),
    status: z.enum(["ACTIVE", "INACTIVE", "PENDING"]),
});

export type UserAddFormData = z.infer<typeof userAddSchema>;
export type UserEditFormData = z.infer<typeof userEditSchema>;
