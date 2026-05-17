import mongoose from "mongoose";

const seleccionadoSchema = new mongoose.Schema({
  empleoId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Empleo",
    required: true
  },
  titulo: { type: String, required: true },
  empresa: { type: String, required: true },
  descripcion: { type: String, required: true },
  ubicacion: { type: String, required: true },
  salario: { type: String, required: true }
}, {
  timestamps: true
});

const Seleccionado = mongoose.model("Seleccionado", seleccionadoSchema);

export default Seleccionado;