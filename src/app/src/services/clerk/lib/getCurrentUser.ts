//This is the server component where we are doing the session token getting from browser
import { auth } from "@clerk/nextjs/server"
import { cacheTag } from "next/dist/server/use-cache/cache-tag";
import { getUserIdTag } from "@/features/users/dbCache";
import { db } from "@/drizzle/db";
import { UserTable } from "@/drizzle/schema";
import { eq } from "drizzle-orm";


export async function getCurrentUser({allData = false} = {}) {

    //Right here --> I will start grabbing the session token out of my browser cookies and validating + decrypting it
    const { userId, redirectToSignIn} = await auth(); 

    //Once I am done with grabbing session token and decrypting + validating it
    //I will simply do some sort of conditional data loading 
    return {
        userId,
        redirectToSignIn,
        user: allData && userId !=null ? await getUser(userId) : undefined,
    }
}

async function getUser(id: string) {
    //Now right here --> I will be quering the database
    "use cache" //This is for monitoring of my Db queries and creation of box in the case if I don't have one 
    //in the cache memory
    cacheTag(getUserIdTag(id));

    return db.query.UserTable.findFirst({
        where: eq(UserTable.id, id)
    })
} 