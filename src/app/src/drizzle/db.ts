//This file right here is used to establish the connection and 
//Communication between my drizzle ORM and the docker container (that has the postgres) 


//Right here --> I am getting the DATABASE_URL string from my 
//data/env/server.ts in order for my drizzle ORM to establish connection
//With my docker container and the postgres inside of it
import { env } from "@/data/env/server";
import { drizzle } from 'drizzle-orm/node-postgres'
import * as schema from "@/drizzle/schema"


//Db constant is used to communicate with the postgres (drizzle ORM postgres communication)
//Not only that it will grab that specific DATABASE_URL to establish network connection with all variables to create the POSTGRES
//But it will also grab the schema
export const db = drizzle(env.DATABASE_URL, { schema });
