//This component is the set of instructions (it's not really doing anything unless)
//We need dbCache.ts when it comes to storing the information in cache



import { getGlobalTag, getIdTag } from "@/lib/dataCache";
import { revalidateTag } from "next/cache";

export function getUserGlobalTag() {
    return getGlobalTag("users")
}

export function getUserIdTag(id: string) {
    return getIdTag("users", id)
}

export function revalidateUserCache(id: string) {
    revalidateTag(getUserGlobalTag()); 
    revalidateTag(getUserIdTag(id));
}