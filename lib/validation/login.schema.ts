import { z } from "zod";
import { emailSchema } from "./shared/email.schema";

export const loginSchema = emailSchema.extend({
    password: z
        .string()
        .min(1, "Password is required")
        .min(6, "Password must be at least 6 characters"),
});

export type LoginFormData = z.infer<typeof loginSchema>;
