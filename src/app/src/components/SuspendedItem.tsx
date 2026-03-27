//How this stuff would really work --> I need to get the promised object of T
import { ReactNode } from "react" //The ReactNode is anything (like a text, number, and anything else)
import { Suspense } from "react"


//Right here --> it's going to receive an item, and the item will be the Promise of T (armory for object or whatever I will pass to my item)
export function SuspendedItem<T>({
    item,
    fallback,
    result
}: {
    //My result is also going to render the Item of T as a JSX
    item: Promise<T>
    fallback: ReactNode
    result: (item: T) => ReactNode
}) {
    return <Suspense fallback = {fallback}>
        <InnerWrapper item = {item} result = {result}/>
    </Suspense>
}

async function InnerWrapper<T>({
    item,
    result
}: {
    //My result is also going to return an item of T
    item: Promise<T>,
    result: (item: T) => ReactNode
}) {
    //After all operations --> I will simply get the item to my resolvedItem (due to await)
    const resolvedItem = await item;
    //and I will pass that resolvedItem that I really need to my result and it will render it 
    return <>{result(resolvedItem)}</>
}