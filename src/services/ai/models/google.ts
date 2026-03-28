//This part is for gemini of course.


//Right here --> this specific utility constant of google is going to help us
//use the createGoogleGenerativeAI with the google gemini secret key in order to set up the bridge connection
//between our app (resume notebook) and google AI models.



import { env } from "@/data/env/server";

import {createGoogleGenerativeAI} from "@ai-sdk/google";

export const google = createGoogleGenerativeAI({
    apiKey: env.GEMINI_API_KEY
})