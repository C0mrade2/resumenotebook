//We will have our utility function right here in order to fetch the data in order to grab the messages
//through our humeChatId that we've got
import { env } from "@/data/env/server";
import { Hume } from "hume";
import { HumeClient } from "hume"; //We are specifically using the HumeClient in order to
//create the brand new instance of hume client. This instance of HumeClient under name of "client"
//Will help us authenticate the connection between hume external servers and our API/server

export async function fetchChatMessages(humeChatId: string) {
    "use cache"


    //First of all --> I have my client. It helps me establish the connection between my server component of api.ts with my hume AI API
    const client = new HumeClient({apiKey: env.HUME_API_KEY})

    //This is the specific array where all messages wi ll be passed into.
    const allChatEvents: Hume.empathicVoice.ReturnChatEvent[] = []

    //Then --> I have chatEventsIterator. That specific constant will work in a such way --> it will use our 
    //client functionality in order to go to specific route of emphaticVoice.chats and execute method
    //of listChatEvents that will basically authenticate our humeChatId and get the options of messages that will go from 0 to maximum pageSize of 100 
    const chatEventsIterator = await client.empathicVoice.chats.listChatEvents(humeChatId, {pageNumber: 0, pageSize: 100})

    //Once I've got every message --> I will basically await for it and I'd like to go for "for cycle"

    //I will have every chatEvent message/one thing coming up from chatEventsIterator
    //and my for define in TS is going to await for it to come --> and only at that moment --> it will push chatEvent (message)
    //Into the array of allChatEvents
    for await (const chatEvent of chatEventsIterator) {
        allChatEvents.push(chatEvent)
    }

    //By the time when we've pushed messages to allChatEvents --> every message is coming to condensedChatMessages
    //And the mechanism there is simple --> all the messages coming up are gonna be checked on data and then passed down to accumulate message object
    //as either last message or new ones coming and there will be also check whether coming data.isUser is equivalent to that acc.isUser
    return allChatEvents
    //In the case if --> data is not compatible to new data --> old acc message will just be returned and it will be passed down
    //to our CondensedMessages where we will simply go through every single one of them to later render out the accumulated message
    //Based on .isUser status of that message
}