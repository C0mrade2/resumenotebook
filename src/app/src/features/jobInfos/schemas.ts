//This is schema for the way of how my form component of JobInfoForm that is located in 
//features/jobInfos/components/JobInfoForm.tsx 


import { experienceLevels } from "@/drizzle/schema";
import z from "zod";

//This is the schema for my for 
//It has the name, title, experienceLevel, and description
export const jobInfoSchema = z.object({
  name: z.string().min(1, "Required"),
  title: z.string().min(1).nullable(),
  experienceLevel: z.enum(experienceLevels),
  description: z.string().min(1, "Required"),
});