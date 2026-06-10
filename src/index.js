import dotenv from "dotenv"
import app from "./app.js"
import connectDB from "./db/database.js"
import dns from 'dns';

dns.setServers(["1.1.1.1", "8.8.8.8"]);

dotenv.config({
    path:"./.env",
});

const port = process.env.PORT || 3000

app.get('/', (req, res) => {
  res.send('Welcome to Home Page!')
})

connectDB().then(() => {
    app.listen(port, () => {
        console.log(`Server is running on port http://localhost:${port}`)
    })
}).catch((error) => {
    console.error("Failed to connect to the database:", error)
})