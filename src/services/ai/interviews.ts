//This is the function we are building right now --> after going through the receive of our
//humeChatId + jobInfo (through interview.jobInfo) + userName (through user that we've got in our)
//generateInterviewFeedback --> so we will simply pass down these props to that services/ai/interviews.ts



//The generateAiInterviewFeedback is an actual business/Micro-Service logic of my app.
//It's going to basically receive the humeChatId from our interview (that we've went through)
//When we were dealing with setting up a feedback (during the process of generateInterviewFeedback) 
//in the part of our app in database (cuz there --> we are later updating our database with feedback)//which is accompanied with an object of error to be falsy so we can later see feedback
import { JobInfoTable } from "@/drizzle/schema"
import { fetchChatMessages } from "../hume/lib/api"
import {generateText} from "ai"
import { google } from "./models/google"



export async function generateAiInterviewFeedback({
    humeChatId,
    jobInfo,
    userName
}: {
    humeChatId: string,
    jobInfo: Pick<typeof JobInfoTable.$inferSelect, "title" | "description" | "experienceLevel">
    userName: string
}) {
    //Then --> i want to go after I've received everything here --> from my humeChatId and etc (user + jobInfo) after checking for interview (cuz how can we get humeChatId if I don't have interview) + 
    //humeChatId can only be in interview as a material thing only if we have it (after web socket connection finished and our interview got updated with it)
    //-->we'd like to receive the messages first of our interview and then make a feedback 
    const messages = await fetchChatMessages(humeChatId);

    //Once I've received every message out of the array of allChatEvents --> i'd like to do manual check by myself (not through condensedChatMessages)

    //Checking out type of message (either by agent or user)
    const formattedMessages = messages.map((message) => {
        if(message.type !== "USER_MESSAGE" && message.type !== "AGENT_MESSAGE") {
            return null;
        }
        //Checking out whether there's any text in there 
        if(message.messageText == null) return null;

        return {
            speaker: message.type === "USER_MESSAGE" ? "interviewee" : "interviewer",
            text: message.messageText,
            emotionFeatures: message.role === "USER" ? message.emotionFeatures : undefined,
         }
    })
        const {text} = await generateText({
            model: google("gemini-2.5-flash"),
            prompt: JSON.stringify(formattedMessages),
            experimental_continueSteps: true,
            system: `You are an expert interview coach and evaluator. Your role is to analyze a mock job interview transcript and provide clear, detailed, and structured feedback on the interviewee's performance based on the job requirements. Your output should be in markdown format.
  
---

Additional Context:

Interviewee's name: ${userName}
Job title: ${jobInfo.title}
Job description: ${jobInfo.description}
Job Experience level: ${jobInfo.experienceLevel}

---

Transcript JSON Format:

speaker: "interviewee" or "interviewer"
text: "The actual spoken text of the message"
emotionFeatures: "An object of emotional features where the key is the emotion and the value is the intensity (0-1). This is only provided for interviewee messages."

---

Your Task:

Review the full transcript and evaluate the interviewee's performance in relation to the role. Provide detailed, structured feedback organized into the following primary categories (do not repeat the subcategories in your response and instead just use them as reference for what to look for and include in your response):

---

Feedback Categories:

1. **Communication Clarity**
   - Was the interviewee articulate and easy to understand?
   - Did they use structured and appropriate language for this job and experience level?

2. **Confidence and Emotional State**
   - Based on the provided emotional cues and speech content, how confident did the interviewee appear?
   - Highlight any nervous or hesitant moments that may have affected the impression they gave.

3. **Response Quality**
   - Did the interviewee respond with relevant, well-reasoned answers aligned with the job requirements?
   - Were answers appropriately scoped for their experience level (e.g., detail depth, use of examples)?

4. **Pacing and Timing**
   - Analyze delays between interviewer questions and interviewee responses.
   - Point out long or unnatural pauses that may indicate uncertainty or unpreparedness.

5. **Engagement and Interaction**
   - Did the interviewee show curiosity or ask thoughtful questions?
   - Did they engage with the conversation in a way that reflects interest in the role and company?

6. **Role Fit & Alignment**
   - Based on the job description and the candidate's answers, how well does the interviewee match the expectations for this role and level?
   - Identify any gaps in technical or soft skills.

7. **Overall Strengths & Areas for Improvement**
   - Summarize top strengths.
   - Identify the most important areas for improvement.
   - Provide a brief overall performance assessment.

---

Additional Notes:

- Reference specific moments from the transcript, including quotes and timestamps where useful. Do not return specific emotional features in your response.
- Tailor your analysis and feedback to the specific job description and experience level provided.
- Be clear, constructive, and actionable. The goal is to help the interviewee grow.
- Do not include an h1 title or information about the job description in your response, just include the feedback.
- Refer to the interviewee as "you" in your feedback. This feedback should be written as if you were speaking directly to the interviewee.
- Include a number rating (out of 10) in the heading for each category (e.g., "Communication Clarity: 8/10") as well as an overall rating at the very start of the response.
- Stop generating output as soon you have provided the full feedback.`,


    })
    return text

}

