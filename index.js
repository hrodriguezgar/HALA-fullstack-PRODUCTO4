import express from "express";
import { graphqlHTTP } from "express-graphql";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import { createServer } from "http"; // Requerido para WebSockets
import { Server } from "socket.io";   // Requerido para WebSockets

import { schema } from "./schema.js";
import { root } from "./resolvers.js";
import { connectDB } from "./db.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;


const httpServer = createServer(app);


const io = new Server(httpServer, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});


app.set("io", io);

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("API GraphQL y WebSockets Producto 4 Activa.");
});

// Configuración de GraphQL con Contexto para lectura de Roles
app.use(
  "/graphql",
  graphqlHTTP((req) => {
    const authHeader = req.headers.authorization || "";
    let usuarioToken = null;

    if (authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      try {
        usuarioToken = jwt.verify(token, "CLAVESUPERSEGURA");
      } catch (error) {
        console.log("Token inválido o expirado");
      }
    }

    return {
      schema,
      rootValue: root,
      graphiql: true,
      context: { 
        usuario: usuarioToken,
        io: io 
      }
    };
  })
);

// Conexión a la Base de Datos
await connectDB();


io.on("connection", (socket) => {
  console.log("Un usuario se ha conectado por WebSocket:", socket.id);

  socket.on("disconnect", () => {
    console.log("Un usuario se ha desconectado");
  });
});

//Ahora encendemos el 'httpServer', no 'app' direktamente
httpServer.listen(port, () => {
  console.log(`Servidor disponible en http://localhost:${port}/graphql`);
  console.log(`Servidor de WebSockets escuchando en el mismo puerto`);
});