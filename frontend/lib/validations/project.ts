import { z } from "zod";

export const projectStatusEnum = z.enum(["planned", "active", "completed", "on_hold"]);

export const createProjectSchema = z
  .object({
    name: z.string().min(2, "Project name is required").max(200),
    description: z.string().max(500).optional().or(z.literal("")),
    status: projectStatusEnum.default("planned"),
    startDate: z.string().optional().or(z.literal("")),
    endDate: z.string().optional().or(z.literal("")),
    managerId: z.string().optional(),
  })
  .refine(
    (data) =>
      !data.startDate || !data.endDate || new Date(data.startDate) <= new Date(data.endDate),
    { message: "End date must be after start date", path: ["endDate"] }
  );
export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export const editProjectSchema = createProjectSchema;
export type EditProjectInput = z.infer<typeof editProjectSchema>;
