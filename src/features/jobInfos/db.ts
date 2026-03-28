//This file right here stands for insertion of my data (that I've got) based on the object (that contains userId and data)

import { db } from "@/drizzle/db";
import { JobInfoTable } from "@/drizzle/schema";
import { revalidateJobInfoCache } from "./dbCache";
import { eq } from "drizzle-orm";

//This function stands for using the drizzle ORM, and also the JobInfoTable to actually insert that specific jobInfo object
//to our database 
export async function insertJobInfo(jobInfo: typeof JobInfoTable.$inferInsert) {
    const [newJobInfo] = await db.insert(JobInfoTable).values(jobInfo).returning({
        id: JobInfoTable.id,
        userId: JobInfoTable.userId
    })
    //Before even returning our newJobInfo --> we are going to
    revalidateJobInfoCache(newJobInfo)

    return newJobInfo
}

export async function updateJobInfo(id: string, jobInfo: Partial<typeof JobInfoTable.$inferInsert>) {
  const [updatedJobInfo] = await db.update(JobInfoTable).set(jobInfo).where(eq(JobInfoTable.id, id)).returning({
      id: JobInfoTable.id,
      userId: JobInfoTable.userId,
    });
    
  revalidateJobInfoCache(updatedJobInfo);

  return updatedJobInfo;
}
