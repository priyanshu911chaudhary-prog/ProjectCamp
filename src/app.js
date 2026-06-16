import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

const app = express();

// basic configuration
app.use(express.json({limit: '16kb'}));
app.use(express.urlencoded({extended: true, limit: '16kb'}));
app.use(express.static('public'));
app.use(cookieParser());

//cors configuration
app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(',') || 'http://localhost:5173',
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS","PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
}),
);

// import the routes
import healthCheckrouter from "./routes/healthcheck.route.js"
import authRouter from "./routes/auth.route.js"
import projectRouter from "./routes/project.route.js"
import taskRouter from "./routes/task.route.js"
import noteRouter from "./routes/note.route.js"

app.use('/api/v1/health', healthCheckrouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/projects', projectRouter);
app.use('/api/v1/tasks', taskRouter);
app.use('/api/v1/notes', noteRouter);

export default app;