import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("Falta MONGODB_URI en el archivo .env");
}

export async function connectDB() {
  try {
    await mongoose.connect(uri);
    console.log(`Conectado a MongoDB con Mongoose`);
  } catch (error) {
    console.error("Error al conectar a MongoDB con Mongoose:", error.message);
    process.exit(1); 
  }
}