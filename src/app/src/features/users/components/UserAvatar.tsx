import { Avatar, AvatarFallback, AvatarImage } from "../../../components/ui/avatar"
import { ComponentProps } from "react";

//User avatar functionality works in a such way that:
//I am getting the user and everything related to it (name, imaegUrl) and I am just passing it down to it (to my UserAvatar)
//Here --> rendering happens
export function UserAvatar({user, ...props} : {user: {name: string; imageUrl: string} & ComponentProps<typeof Avatar>} ) { 
    return (
    <Avatar {...props}>
        <AvatarImage src={user.imageUrl} alt={user.name} />
        <AvatarFallback className="uppercase">
            {user.name
            .split(" ")
            .slice(0, 2)
            .map((n) => n[0])
            .join("")
           }
        </AvatarFallback>
    </Avatar>

    )
}