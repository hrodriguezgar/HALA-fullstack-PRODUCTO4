import mongoose from "mongoose";

const empleoSchema = new mongoose.Schema({
  titulo: {
    type: String,
    required: [true, "El título es obligatorio"],
    trim: true
  },
  empresa: {
    type: String,
    required: [true, "La empresa es obligatoria"],
    trim: true
  },
  descripcion: {
    type: String,
    required: [true, "La descripción es obligatoria"]
  },
  ubicacion: {
    type: String,
    required: [true, "La ubicación es obligatoria"],
    trim: true
  },
  salario: {
    type: String,
    required: [true, "El salario es obligatorio"]
  }
}, {
  timestamps: true
});

const Empleo = mongoose.model("Empleo", empleoSchema);

export default Empleo;