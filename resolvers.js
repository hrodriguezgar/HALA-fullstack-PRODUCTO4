import Usuario from "./models/Usuario.js";
import Empleo from "./models/Empleo.js";
import Seleccionado from "./models/Seleccionado.js";
import jwt from "jsonwebtoken";

export const root = {
  // --- RESOLVERS DE USUARIOS ---
  usuarios: async (args, context) => {
    try {

      if (!context || !context.usuario || context.usuario.role !== "admin") {
        throw new Error("No autorizado. Solo los administradores pueden ver los usuarios.");
      }
      
      return await Usuario.find();
    } catch (error) {
      throw new Error(error.message);
    }
  },

  crearUsuario: async ({ input }) => {
    try {

      const nuevoUsuario = new Usuario(input);
      return await nuevoUsuario.save();
    } catch (error) {

      if (error.code === 11000) {
        throw new Error("El email ya está registrado");
      }
      throw new Error(error.message);
    }
  },

  actualizarUsuario: async ({ id, correo }) => {
    try {

      const usuarioActualizado = await Usuario.findByIdAndUpdate(
        id,
        { email: correo },
        { new: true, runValidators: true }
      );

      if (!usuarioActualizado) {
        throw new Error("No se pudo encontrar el usuario");
      }

      return usuarioActualizado;
    } catch (error) {
      throw new Error(error.message);
    }
  },

  borrarUsuario: async ({ email }) => {
    try {
      const resultado = await Usuario.deleteOne({ email });
      return resultado.deletedCount === 1;
    } catch (error) {
      throw new Error(error.message);
    }
  },

  login: async ({ email, password }) => {
    try {
 
      const usuario = await Usuario.findOne({ email, password });


      if (!usuario) {
        throw new Error("Credenciales incorrectas");
      }


      const token = jwt.sign(
        { id: usuario._id, role: usuario.role },
        "CLAVE_SECRETA_SUPER_SEGURA", 
        { expiresIn: "2h" } 
      );


      return token;
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // --- RESOLVERS DE EMPLEOS ---
  empleos: async () => {
    try {
      return await Empleo.find();
    } catch (error) {
      throw new Error(error.message);
    }
  },

  crearEmpleo: async ({ input }, context) => {
    try {
      if (!context || !context.usuario || context.usuario.role !== "admin") {
        throw new Error("No autorizado. Solo los administradores pueden crear empleos.");
      }

      const nuevoEmpleo = new Empleo(input);
      const resultado = await nuevoEmpleo.save();

      // Emitimos el evento 'empleoCreado' a todo el mundo
      if (context.io) {
        context.io.emit("empleoCreado", resultado);
      }

      return resultado;
    } catch (error) {
      throw new Error(error.message);
    }
  },

  guardarSeleccion: async ({ empleoId }, context) => {
    try {
      const empleo = await Empleo.findById(empleoId);
      if (!empleo) {
        throw new Error("No existe ningún empleo con ese id");
      }

      const guardado = await Seleccionado.findOneAndUpdate(
        { empleoId },
        {
          empleoId,
          titulo: empleo.titulo,
          empresa: empleo.empresa,
          descripcion: empleo.descripcion,
          ubicacion: empleo.ubicacion,
          salario: empleo.salario
        },
        { upsert: true, new: true }
      );

      if (context.io) {
        context.io.emit("empleoSeleccionado", guardado);
      }

      return guardado;
    } catch (error) {
      throw new Error(error.message);
    }
  },

  borrarEmpleo: async ({ id }) => {
    try {
      const resultado = await Empleo.findByIdAndDelete(id);
      return Boolean(resultado);
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // --- RESOLVERS DE SELECCIONADOS ---
  seleccionados: async () => {
    try {
      return await Seleccionado.find();
    } catch (error) {
      throw new Error(error.message);
    }
  },

  guardarSeleccion: async ({ empleoId }) => {
    try {

      const empleo = await Empleo.findById(empleoId);
      if (!empleo) {
        throw new Error("No existe ningún empleo con ese id");
      }


      const guardado = await Seleccionado.findOneAndUpdate(
        { empleoId },
        {
          empleoId,
          titulo: empleo.titulo,
          empresa: empleo.empresa,
          descripcion: empleo.descripcion,
          ubicacion: empleo.ubicacion,
          salario: empleo.salario
        },
        { upsert: true, new: true }
      );

      return guardado;
    } catch (error) {
      throw new Error(error.message);
    }
  }
};