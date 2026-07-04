const mongoose = require('mongoose');

// Schema de Suscripción
const suscripcionSchema = new mongoose.Schema({
    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true,
        index: true
    },
    servicio: {
        type: String,
        required: true,
        trim: true,
        minlength: 3
    },
    plan: {
        type: String,
        required: true,
        enum: ['Básico', 'Estándar', 'Premium', 'Empresarial'],
        
    },
    costoMensual: {
        type: Number,
        required: true,
        min: 0
    },
    fechaInicio: {
        type: Date,
        required: true,
        default: Date.now
    },
    fechaRenovacion: {
        type: Date,
        required: true
    },
    estado: {
        type: String,
        required: true,
        enum: ['Activa', 'Pausada', 'Cancelada', 'Vencida'],
        default: 'Activa'
    },
    metodoPago: {
        type: String,
        required: true,
        enum: ['Tarjeta Crédito', 'Tarjeta Débito', 'Transferencia', 'PayPal'],
        
    },
    moneda: {
        type: String,
        required: true,
        enum: ['CLP', 'USD', 'EUR', 'ARS'],
        default: 'CLP'
    },
    renovacionAutomatica: {
        type: Boolean,
        default: true
    },
    fechaCreacion: {
        type: Date,
        default: Date.now
    }
}, { 
    timestamps: true,
    collection: 'suscripciones'
});

// Índice compuesto para optimizar búsquedas
suscripcionSchema.index({ usuario: 1, estado: 1 });

const Suscripcion = mongoose.model('Suscripcion', suscripcionSchema);

module.exports = Suscripcion;
