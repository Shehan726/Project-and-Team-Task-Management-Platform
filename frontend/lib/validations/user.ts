import { z } from "zod";

export const roleEnum = z.enum(["admin", "project_manager", "team_member"]);

export const createUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  role: roleEnum.default("team_member"),
});
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const editUserSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(120),
  role: roleEnum,
  isActive: z.boolean(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128)
    .optional()
    .or(z.literal("")),
});
export type EditUserInput = z.infer<typeof editUserSchema>;
