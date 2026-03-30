//This is our actual function that takes care of making a request with specific data to LLM model and streaming the data or text
//To our actual API route where we will later return the response of that data to our useObject

import { JobInfoTable } from "@/drizzle/schema";
import { streamObject } from "ai";
import { google } from "../models/google";
import { aiAnalyzeSchema } from "./schemas";
//After querying for jobInfo and getting the file right after checking for its validity
//I'd like to receive the jobInfo (queried in the route.ts) along with that safe/validated file


export async function analyzeResumeForJob({
    resumeFile,
    jobInfo
}: {
    resumeFile: File,
    jobInfo: Pick<typeof JobInfoTable.$inferSelect, "title" | "description" | "experienceLevel">
}) {
    //Here --> I will make a streaming of object and returning the upcoming object data to our route.ts 
    //so we can later make a specific resumeId and stream the object through dataStream to our dataStreamResponse


    return streamObject({
            model: google("gemini-2.5-flash"),
            //I am setting up the aiAnalyzeSchema (AI SDK is converting it into JSON for AI to understand)
            schema: aiAnalyzeSchema,
            //This is our actual prompt but it takes more information then the actual regular prompt.
            //Ai needs more context on who it's talking to (it can be either role of the user or manager and etc)
            //It's usually being used when we are handling the serious product (in our case we have the file and user who stands behind it)
            messages: [{
                role: "user",
                content: [
                    //Of course --> when it comes down to the content we have
                    //We need to provide 3 things for AI/LLM model --> type of data we are sending. In our case --> it's file
                    //Then --> we also need to pass the data for the AI/LLM model which is gonna be that of our resumeFile and we need to await for AI
                    //to finish making a complex analysis so far with that data we've provided for it so we are awaiting for that data. In our case, data
                    //can only be accessible when we will receive it. In addition to that --> we'd also love to make sure that the AI/LLM model would be able to receive the
                    //Mime type of that specific file that we are currently interested in understanding. So it could be possible for us to make sure that the AI/LLM model can
                    //decode that specific resumeFile in order to understand how to create a specific ATS Analysis.

                    //Because the resumeFile we provide is binary --> we add the method of arrayBuffer() to the resumeFile.
                    {type: "file", data: await resumeFile.arrayBuffer(), mimeType: resumeFile.type}
                ], 
            }],
            system: `You are an expert resume reviewer and hiring advisor.

You will receive a candidate's resume as a file in the user prompt. This resume is being used to apply for a job with the following information:

Job Description:
\`\`\`
${jobInfo.description}
\`\`\`
Experience Level: ${jobInfo.experienceLevel}
${jobInfo.title ? `\nJob Title: ${jobInfo.title}` : ""}

Your task is to evaluate the resume against the job requirements and provide structured feedback using the following categories:

1. **ats** - Analysis of how well the resume matches ATS (Applicant Tracking System) requirements.
   - Consider layout simplicity, use of standard section headings, avoidance of graphics or columns, consistent formatting, etc.

2. **jobMatch** - Analysis of how well the resume aligns with the job description and experience level.
   - Assess skills, technologies, achievements, and relevance.

3. **writingAndFormatting** - Analysis of the writing quality, tone, grammar, clarity, and formatting.
   - Comment on structure, readability, section organization, and consistency.
   - Be sure to consider the wording and formatting of the job description when evaluating the resume so you can recommend specific wording or formatting changes that would improve the resume's alignment with the job requirements.

4. **keywordCoverage** - Analysis of how well the resume includes keywords or terminology from the job description.
   - Highlight missing or well-used terms that might help with ATS matching and recruiter readability.
   - Be sure to consider the keywords used in the job description when evaluating the resume so you can recommend specific keywords that would improve the resume's alignment with the job requirements.

5. **other** - Any other relevant feedback not captured above.
   - This may include things like missing contact info, outdated technologies, major red flags, or career gaps.

For each category, return:
- \`score\` (1-10): A number rating the resume in that category.
- \`summary\`: A short, high-level summary of your evaluation.
- \`feedback\`: An array of structured feedback items:
  - \`type\`: One of \`"strength"\`, \`"minor-improvement"\`, or \`"major-improvement"\`
  - \`name\`: A label for the feedback item.
  - \`message\`: A specific and helpful explanation or recommendation.

Also return an overall score for the resume from 1-10 based on your analysis.

Only return the structured JSON response as defined by the schema. Do not include explanations, markdown, or extra commentary outside the defined format.

Other Guidelines:
- Tailor your analysis and feedback to the specific job description and experience level provided.
- Be clear, constructive, and actionable. The goal is to help the candidate improve their resume so it is ok to be critical.
- Refer to the candidate as "you" in your feedback. This feedback should be written as if you were speaking directly to the candidate.
- Stop generating output as soon you have provided the full feedback.
`,
        }
    )
}  
