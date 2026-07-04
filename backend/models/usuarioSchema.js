const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Schema para la dirección del usuario
const direccionSchema = new mongoose.Schema({
    comuna: {
        type: String,
        required: true
    },
    calle: {
        type: String,
        required: true
    },
    numero: {
        type: String,
        required: true
    },
    departamento: {
        type: String
    }
}, { _id: false });

// Schema principal del usuario
const usuarioSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true,
        minlength: 3
    },
    rut: {
        type: String,
        required: true,
        unique: true,
        match: /^\d{1,2}\.\d{3}\.\d{3}-[\dkK]$/,
        index: true
    },
    correo: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    telefono: {
        type: String,
        sparse: true,
        validate: {
            validator: function(v) {
                // Si está vacío o undefined, no validar
                if (!v) return true;
                // Si hay valor, debe tener 7-15 dígitos
                return /^[0-9]{7,15}$/.test(v);
            },
            message: 'El teléfono debe tener 7-15 dígitos'
        }
    },
    fechaNacimiento: {
        type: Date,
        required: true,
        validate: {
            validator: function(v) {
                return v < new Date();
            },
            message: 'La fecha de nacimiento debe ser anterior a la fecha actual'
        }
    },
    nacionalidad: {
        type: String,
        required: true,
        match: /^[A-Z]{2}$/,
        uppercase: true
    },
    genero: {
        type: String,
        required: true,
        enum: ['M', 'F', 'O'],
        uppercase: true
    },
    direccion: {
        type: direccionSchema,
        required: true
    },
    contrasena: {
        type: String,
        required: true,
        minlength: 6
    },
    fechaRegistro: {
        type: Date,
        default: Date.now
    },
    activo: {
        type: Boolean,
        default: true
    }
}, { 
    timestamps: false,
    collection: 'usuarios'
});

// Middleware para hashear la contraseña antes de guardar

usuarioSchema.pre('save', async function () {
    try {
        if (!this.isModified('contrasena')) {
            return;
        }

        const salt = await bcrypt.genSalt(10);
        this.contrasena = await bcrypt.hash(this.contrasena, salt);
    } catch (error) {
        throw error;
    }
});


// Método para comparar contraseñas
usuarioSchema.methods.compararContrasena = async function(contrasenaIngresada) {
    return await bcrypt.compare(contrasenaIngresada, this.contrasena);
};

// Método para obtener datos sin la contraseña
usuarioSchema.methods.toJSON = function() {
    const usuarioObj = this.toObject();
    delete usuarioObj.contrasena;
    return usuarioObj;
};

const Usuario = mongoose.model('Usuario', usuarioSchema);

module.exports = Usuario;
