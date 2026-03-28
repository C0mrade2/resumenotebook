//Right here --> I will start building the Formatter for different difficulties
import { QuestionLevel } from "@/drizzle/schema";

//We are making sure that the difficulty that we receive is gonna be that of the type of QuestionLevel (actual type of difficulties)
export function formatQuestionDifficulty(difficulty: QuestionLevel) {
    
    switch(difficulty){
        case "easy":
            return "Easy"
        case "medium": 
            return "Medium"
        case "hard": 
            return "Hard"
            //In case if the question difficulties that we receive that we need to format do not align with QuestionLevel types
            //We will throw an erro
        default:
         throw new Error(`
            Unknown question difficulty ${difficulty satisfies never}`)
    }
}