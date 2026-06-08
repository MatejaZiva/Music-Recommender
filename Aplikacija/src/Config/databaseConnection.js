import postgres from "postgres"

const sql = postgres
    ({host:"localhost",
    port:5432,
    database:"postgres",
    username:process.env.DATABASE_USERNAME,
    password:process.env.DATABASE_PASSWORD})

export default sql