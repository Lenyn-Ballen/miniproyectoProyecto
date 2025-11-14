export const validations = {
  // Validación de login (máx 40 caracteres, no case-sensitive)
  login: (value) => {
    if (!value || value.trim() === '') {
      return 'El login es obligatorio';
    }
    if (value.length > 40) {
      return 'El login no puede exceder 40 caracteres';
    }
    return null;
  },

  // Validación de password (máx 200 caracteres)
  password: (value) => {
    if (!value || value.trim() === '') {
      return 'La contraseña es obligatoria';
    }
    if (value.length > 200) {
      return 'La contraseña no puede exceder 200 caracteres';
    }
    return null;
  },

  // Validación de email
  email: (value) => {
    if (!value) return 'El email es obligatorio';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      return 'Formato de email inválido';
    }
    return null;
  },

  // Validación de solo números
  soloNumeros: (value) => {
    if (value && !/^\d+$/.test(value)) {
      return 'Este campo solo acepta números';
    }
    return null;
  },

  // Validación de longitud máxima
  maxLength: (value, max) => {
    if (value && value.length > max) {
      return `No puede exceder ${max} caracteres`;
    }
    return null;
  },

  // Validación de campo obligatorio
  required: (value) => {
    if (!value || value.toString().trim() === '') {
      return 'Este campo es obligatorio';
    }
    return null;
  },

  // Validación de fecha
  fecha: (value) => {
    if (!value) return 'La fecha es obligatoria';
    const fecha = new Date(value);
    const hoy = new Date();
    if (fecha > hoy) {
      return 'La fecha no puede ser futura';
    }
    return null;
  },

  // Validación de teléfono
  telefono: (value) => {
    if (!value) return 'El teléfono es obligatorio';
    if (!/^\d{10}$/.test(value)) {
      return 'El teléfono debe tener 10 dígitos';
    }
    return null;
  },

  // Validación de documento
  documento: (value) => {
    if (!value) return 'El documento es obligatorio';
    if (!/^\d{5,15}$/.test(value)) {
      return 'El documento debe tener entre 5 y 15 dígitos';
    }
    return null;
  }
};