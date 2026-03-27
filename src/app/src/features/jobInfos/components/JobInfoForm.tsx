//This is the client component
"use client";



import { JobInfoTable } from "@/drizzle/schema";
//Initializing the brain of my form. Which is gonna be "useForm"
import { useForm } from "react-hook-form";

//The zodRevolver connects my zod schema to my form.
//It helps us to make sure that no data gets submitted so far
//due to the internal checks that are there. Zod stops the submission by throwing an error
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { jobInfoSchema } from "../schemas"; // Adjust path as needed
import { experienceLevels } from "@/drizzle/schema";
import { formatExperienceLevel } from "../lib/formatters";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { createJobInfo } from "../actions";
import { updateJobInfo } from "../actions";
import { toast } from "sonner";


//Right here --> I've set up the component of JobInfoForm
//It's going to receive a type of jobInfo and the type will be the one we choose from JobInfoTable
export default function JobInfoForm( {jobInfo}: {
  jobInfo? : Pick<typeof JobInfoTable.$inferInsert, "id" | "name" | "title" | "description" | "experienceLevel">
}) {

  //This is the state object of my entire form (basically the brain)
  //It holds --> values, errors (through the resolver), touched fields
  const form = useForm<z.infer<typeof jobInfoSchema>>({
    //In addition to this --> it will also have resolver in order to attach my schema
    //To my entire form
    //If I will pass existing jobInfo --> it will do a pre-filled inputs
    resolver: zodResolver(jobInfoSchema),
    defaultValues: jobInfo ??{
      name: "",
      title: "",
      description: "",
      experienceLevel: "junior"
    },
  });
  //This is the logic that will be continued later 
async function onSubmit(values: z.infer<typeof jobInfoSchema>) {
  // Проверяем наличие ID явно
  const action = (jobInfo && jobInfo.id) ? updateJobInfo.bind(null, jobInfo.id) : createJobInfo;

  const res = await action(values);
  if(res.error) {
    toast.error(res.message)
  }
  // ... логика дальше
}


  //This is our provider --> due to the react context inside of it --> it spreads all the functionalities (of our react hook form)
  //And also once we are done with providing for every thing from our react hook form --> every component inside of the Form wrapper will be tuned in
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
            {/* This is our Form Item right here --> it basically acts as a radio receiver --> it looks at the react context and it wants to receive the value which is compatible with the name attribute of form field */}
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input {...field} value={field.value ?? ""} />
              </FormControl>
              <FormDescription>
                This name is displayed in the UI for easy identification.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

{/* Row for Title and Experience Level */}
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
  <FormField
    control={form.control}
    name="title"
    render={({ field }) => (
      <FormItem className="flex flex-col">
        <FormLabel>Job Title</FormLabel>
        <FormControl>
          <Input 
            className="h-10" 
            placeholder="e.g. Senior Software Engineer" 
            {...field} 
            value={field.value ?? ""} 
            onChange={e => field.onChange(e.target.value || null)}    
        />
        </FormControl>
        <FormDescription className="min-h-[40px]">
          Optional. Only enter if there is a specific job title you are applying for.
        </FormDescription>
        <FormMessage />
      </FormItem>
    )}
  />
  <FormField
    control={form.control}
    name="experienceLevel"
    render={({ field }) => (
      <FormItem className="flex flex-col">
        <FormLabel>Experience Level</FormLabel>
        <Select 
          onValueChange={field.onChange} 
          value={field.value}
        >
          <FormControl>
            <SelectTrigger className="h-10">
              <SelectValue />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            {experienceLevels.map((level) => (
              <SelectItem key={level} value={level}>
                {formatExperienceLevel(level)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {/* Добавляем пустой блок с такой же min-height, чтобы выровнять колонки */}
        <div className="min-h-[40px] hidden lg:block" aria-hidden="true" />
        <FormMessage />
      </FormItem>
    )}
  />
</div>

        {/* Description Field */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="A Next.js 15 and React 19 full stack web developer job that uses Drizzle ORM and Postgres for database management." 
                  className="min-h-[120px]"
                  {...field} 
                />
              </FormControl>
              <FormDescription>
                Be as specific as possible. The more information you provide, the better the interviews will be.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button disabled={form.formState.isSubmitting} type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700">
          <LoadingSwap isLoading = {form.formState.isSubmitting}>          
          Save Job Information
          </LoadingSwap> 
        </Button>
      </form> 
    </Form>
  );
}

//form --> my form
//formState --> meta condition of my form (the condition of the process of my form)
