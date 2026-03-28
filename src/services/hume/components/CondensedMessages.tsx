//Right mow --> we will be creating the client component of CondensedMessages
import { UserAvatar } from "@/features/users/components/UserAvatar";
import { cn } from "@/lib/utils"; //used to attach specific className (existing one with the one we've passed down)
import { BrainCircuitIcon } from "lucide-react";





export function CondensedMessages({messages, user, className, maxFft} : {
    messages: { isUser: boolean; content: string[]}[],
    //First of all --> I will receive the messages (the acc object that contains accumulated data)
    user: { name: string; imageUrl: string },
    //Then I will also receive the information about the user
    className: string //I will also receive the className

    maxFft: number //I will also receive the maxFft (maximumim fast fourier transformation)
}) {
    return (
      //I will wrap everything in the div (meaning that my all messages are gonna be wrapped in big div)

      //I will go through messages and I will return the message so far
  <div className={cn("flex flex-col gap-4 w-full", className)}>
    {messages.map((message, index) => {

      //Right here --> I am making sure that only the recent message will animate
      const shouldAnimate = index === messages.length - 1 && maxFft > 0; //Animate only exists if AI chatbot talks 
      
      //This is the wrapper where I will be displaying my message so far
      //Here I will be displaying message so far
      //It's going to have a key, className of flex items-center gap-5 border pl-4 pr-6 py-4 rounded max-w-3/4 and also the
      //message.isUser conditional styling
      return (
        <div
          key={index}
          className={cn(
            "flex items-center gap-5 border pl-4 pr-6 py-4 rounded max-w-3/4",
            message.isUser ? "self-end" : "self-start"
          )}>


          {message.isUser ? (
            <div className="size-6 flex-shrink-0">
                <UserAvatar user={user} />
            </div>
          ) : (
            <div className="relative">
              <div
                className={cn(
                  "absolute inset-0 border-muted border-4 rounded-full",
                  shouldAnimate ? "animate-ping" : "hidden")}
              />
              <BrainCircuitIcon className="size-6 flex-shrink-0-relative" style={shouldAnimate? {scale: maxFft / 8 + 1} : undefined}/>
            </div>
          )}


          <div className="flex flex-col gap-1">
            {message.content.map((text, i) => (
                <span key={i}>{text}</span>
            ))}
          </div>


        </div>
      );
    })}
  </div>
);
}
 

///i mean i know that I am still getting objects of acc but it's actually 
// the array that has different timings 
// for different acc objects