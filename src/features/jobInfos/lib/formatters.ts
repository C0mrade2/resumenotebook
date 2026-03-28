//Right here --> I am trying to import the ExperienceLevel from my 
//drizzle/schema/jobInfo.ts (type of my experienceLevels)
import { ExperienceLevel } from "@/drizzle/schema";

export function formatExperienceLevel(level: ExperienceLevel) {
    switch(level) {
        case "junior":
            return "Junior";
        case "middle": 
            return "Middle";
        case "senior": 
            return "Senior"
        default: 
            throw new Error(`Unknown experience level: ${level satisfies never}`)
    }
}