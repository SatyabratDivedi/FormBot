import {fileURLToPath} from "node:url";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import {toNodeHandler} from "better-auth/node";
import {createAuth} from "./auth.js";
import route from "./routes/api.js";

dotenv.config({
  path: [".env.local", ".env"].map((file) => fileURLToPath(new URL(file, import.meta.url))),
});

const app = express();
let authReady;

app.use("/api", (req, res, next) => {
  authReady ??= mongoose.connect(process.env.MONGO_URI).then(() => {
    app.locals.auth = createAuth(mongoose.connection);
    app.locals.authHandler = toNodeHandler(app.locals.auth);
  }).catch((error) => {
    authReady = undefined;
    throw error;
  });
  authReady.then(() => next(), next);
});

app.all("/api/auth/*", (req, res, next) => {
  return app.locals.authHandler(req, res).catch(next);
});

app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.get("/", (req, res) => {
  res.send("successfully launch");
});
app.use("/api", route);

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  console.error(error);
  return res.status(error.status || 500).json({msg: "Request failed"});
});

if (!process.env.VERCEL) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log("app is running on port", port));
}

export default app;
