import "dotenv/config";
import http from "http";
import app from "./app.js";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import projectModel from "./models/project.model.js";
import { generateResult } from "./services/ai.service.js";

const PORT = process.env.PORT || 3000;

/* -------------------------------------------------------------------------- */
/* HTTP SERVER */
/* -------------------------------------------------------------------------- */
const server = http.createServer(app);

/* -------------------------------------------------------------------------- */
/* SOCKET.IO WITH CORS */
/* -------------------------------------------------------------------------- */
const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",          // local dev (Vite)
      "http://localhost:3000",
      "https://ai-agent-2-1.onrender.com" // ✅ production frontend
    ],
    methods: ["GET", "POST"],
    credentials: true,
  },
});

/* -------------------------------------------------------------------------- */
/* SOCKET AUTH MIDDLEWARE */
/* -------------------------------------------------------------------------- */
io.use(async (socket, next) => {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers.authorization?.split(" ")[1];

    const { projectId } = socket.handshake.query;

    if (!token) return next(new Error("Authentication token missing"));

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return next(new Error("Invalid projectId"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded) return next(new Error("Invalid token"));

    const project = await projectModel.findById(projectId);
    if (!project) return next(new Error("Project not found"));

    socket.user = decoded;
    socket.project = project;

    next();
  } catch (err) {
    next(err);
  }
});

/* -------------------------------------------------------------------------- */
/* SOCKET CONNECTION */
/* -------------------------------------------------------------------------- */
io.on("connection", (socket) => {
  const roomId = socket.project._id.toString();
  socket.join(roomId);

  console.log(`✅ ${socket.user.email} joined project ${roomId}`);

  socket.on("project-message", async (data) => {
    try {
      if (!data?.message || typeof data.message !== "string") return;

      const message = data.message.trim();
      if (!message) return;

      // Broadcast user message
      socket.broadcast.to(roomId).emit("project-message", {
        ...data,
        sender: socket.user,
      });

      // AI trigger
      if (message.includes("@ai")) {
        if (socket.aiBusy) return;
        socket.aiBusy = true;

        const prompt = message.replace("@ai", "").trim();
        const result = await generateResult(prompt);

        io.to(roomId).emit("project-message", {
          message: result,
          sender: { _id: "ai", email: "AI" },
        });

        socket.aiBusy = false;
      }
    } catch (err) {
      console.error("Socket error:", err.message);
    }
  });

  socket.on("disconnect", () => {
    socket.leave(roomId);
    console.log(`❌ User disconnected from ${roomId}`);
  });
});

/* -------------------------------------------------------------------------- */
/* START SERVER */
/* -------------------------------------------------------------------------- */
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
