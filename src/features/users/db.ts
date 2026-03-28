//This component is the set of instructions (it's not really doing anything unless)
//We need it
//BUT WHAT IS IMPORTANT IS THAT WE ARE USING IT IN OUR WEBHOOKS LOGIC AND CREATION OF NEW ROWS IN DB


import { UserTable } from "@/drizzle/schema"; //First of all --> we have to import the UserTable (The table where we add or delete our brows) (located in the drizzle/schema)
import { db } from "@/drizzle/db"; //This is the constant out of our drizzle/db
import { eq } from "drizzle-orm"; //This is also the method/character that exists in drizzle ORM that we can use when it comes to running commands
//to talk with the database by using the drizzle ORM 


//The process of either adding row or updating the row with fields is happening here
export async function upsertUser(user: typeof UserTable.$inferInsert) {
    await db.insert(UserTable).values(user).onConflictDoUpdate({
        target: [UserTable.id],
        set: user,
    })
}

//The process of deleting the row happens here
export async function deleteUser(id: string) {
    await db.delete(UserTable).where(eq(UserTable.id, id))
}

