"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { UploadIcon } from "lucide-react"
import { useState } from "react"
import { useRef } from "react"
import { experimental_useObject as useObject } from "@ai-sdk/react"
import { toast } from "sonner"
import { LoadingSwap } from "@/components/ui/loading-swap"
import { aiAnalyzeSchema } from "@/services/ai/resume/schemas"

//This is my main actual client component of resume analysis
export function ResumePageClient({jobInfoId} : {jobInfoId: string}) {
    const [isDragOver, setIsDragOver] = useState(false)


    //I Need to set up the useRef constant that's gonna be the private storage for our file (value)
    const fileRef = useRef<File | null>(null);
    //All the data stored in the useRef of fileRef (basically private storage) about file and etc. I will keep the data
    //about the file inside of that specific fileRef private data storage as an object
    
    
    //Essentially, that specific object of file data stored in the fileRef will be fetched in useObject method
    //in order to later provide with the specific object constant of aiAnalysis as an outcome.


    //After we've got the data from the generateAnalysis to our useObject and before that not-json based data
    //had ever hit our api --> we'd like to actually fetch that data
    const {object: aiAnalysis, isLoading, submit: generateAnalysis} = useObject({
        api: "/api/ai/resume/analysis",
        schema: aiAnalyzeSchema,
        //When we are performing generateAnalysis with our body that has jobInfoId and the file data
        //Our useObject --> usually sends out the data to the API route. But by defining the fetch prop here --> we are
        //telling the useObject not to send the data but to repackage it with URL, options (that contains header) and the body itself (based on the formData object)
        //And only then returning that sort of comabined fetched data to API route


        //I also need to put the break point when I will be fetching data (basically my file that I've got in fileRef.current),
        //jobInfoId + adding up the headers and deleting header blocking the formData array
        //Also adding up the url
        fetch: (url, options) => { //My URL here is the actual destination to api.
            //First of all --> we need to set up the header (key-valued pair of plain text)
            //that can tell the server on how to treat my body 
            const headers = new Headers(options?.headers) //I am getting this header out of my options
            //Right here --> I am deleting the header that makes this sort of boundary between my formData and text (header itself)
            headers.delete("Content-Type")
            //Now --> I am setting up the object of formData
            const formData = new FormData();
            //And then --> I am appending 2 entry props (one that has indicator of resume, and other that has an indicator of the jobInfoId).
            //They have their own naming indicator.
            if(fileRef.current){
                formData.append("resumeFile", fileRef.current)
            }
            formData.append("jobInfoId", jobInfoId)
            //Right here --> I AM RETURNING THE FETCHED DATA THAT CONTAINS VALUE-KEY PAIR OF PLAIN TEXT 
            // (TO EXPLAIN MY SERVER HOW TO HANDLE FORMDATA)+ 
            // FORMDATA (RESUME FILE DATA entry prop + JOBINFOID entry prop) + URL (PATHWAY)

            return fetch(url, {...options, headers, body: formData})
        }

    })
    //And I will be awaiting for an object of aiAnalysis


    //Adding up the break point right after we've received the file out of our event object.
    //We need to verify that the file object from the event object is captured correctly inside of our
    //handleFileUpload
    function handleFileUpload(file: File) {

      //This is the check right here --> Once I've received the file out of my event object
      //I'd like to go and check whether the file is there, whether the file.size is more than 10mb and whether the file is of specific format
      fileRef.current = file;
 
        //Check
        //If file is null --> stop the program
        if(file == null) return;
        //If the file we've received so far is more than 10 MB --> then stop the program
        if(file.size > 10 * 1024 * 1024) {
            toast.error("File size exceeds 10MB limit")
            return
        }

        //Now --> we have to check for the file's allowed type that we can process
        const allowedTypes = [
            "application/pdf",
            "application/msword", 
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "text/plain",
        ]
        if(!allowedTypes.includes(file.type)) {
            toast.error("Please upload a PDF, Word document, or text file")
            return
        }


        //Reason why I am setting the up generateAnalysis as null --> to trigger that
        //My fetch logic is triggered
        //Whenever the generateAnalysis with the prop of null is called --> the useObject hook is going to re-trigger and create
        //the fetch prop with url + headers from options and also formData array that contains the jobInfoId and also fileRef.current as entry props
        //Later --> hook is going to return that specific body of data fetched all together (url + object of headers, options, and body that contains the data from formData array)
        generateAnalysis(null)
    }

return (
  <div className="space-y-8 w-full">
    <Card>
      <CardHeader>
        <CardTitle>
            {isLoading ? "Analyzing your resume" : "Upload your resume"}
        </CardTitle>
        <CardDescription>
            {isLoading ? "This may take a couple minutes" : "Upload your resume to get personalized feedback"}
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <LoadingSwap loadingIconClassName="size-16" isLoading={isLoading}>
                    <div
          className={cn(
            "mt-2 border-2 border-dashed rounded-lg p-10 transition-colors relative flex flex-col items-center justify-center text-center",
            isDragOver ? "border-primary bg-primary/5" : "border-muted-foreground/50 bg-muted/10"
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setIsDragOver(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            //Right here --> we will handle our file uploading
            handleFileUpload(e.dataTransfer.files[0] ?? null)

        }}
        >
          <input
            id="resume-upload"
            type="file"
            accept=".pdf, .doc, .docx"
            className="opacity-0 absolute inset-0 cursor-pointer z-10"
            onChange={(e) => {
                //Now --> this is the logic behind an event that takes place for the input
                //This is different from the onDrop
                const file = e.target.files?.[0]
                if(file) handleFileUpload(file)        
            }
            }
          />

          {/* This inner div now wraps everything you want centered together */}
          <div className="flex flex-col items-center gap-3 pointer-events-none">
            <UploadIcon className="size-10 text-muted-foreground" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">
                Drag your resume here or click to upload
              </p>
              <p className="text-xs text-muted-foreground/60">
                PDF, DOCX up to 10MB
              </p>
            </div>
          </div>
        </div>

        </LoadingSwap>
      </CardContent>
    </Card>

    <pre><code>{JSON.stringify(aiAnalysis, null, 2)}</code></pre>
  </div>

  //How it works:
  //The pre and code elements are HTML elements.
  //The pre --> stands for preformatted text. This one allows us to make sure that the format of the text we will form as the
  //HTML based format. When it comes down to the "code". We are telling the browser that the data we've got here JSON stringified is computer code.
  //So it could be possible for us to make sure that the JSON stringified data will have specific format.
  //The null --> makes sure that the aiAnalysis that we have now will display every single prop we had in the object provided
  //2 --> Provide 2 spaces for every level of JSON data provided to us
)
}