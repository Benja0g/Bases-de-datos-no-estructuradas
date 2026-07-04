const mongoose = require('mongoose');

const paisSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        unique: true
    },
    iso2: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        length: 2
    },
    iso3: {
        type: String,
        uppercase: true,
        length: 3
    },
    codigoPais: {
        type: String
    },
    nacionalidad: {
        type: String,
        required: true
    }
}, { 
    collection: 'paises'
});

const Pais = mongoose.model('Pais', paisSchema);

module.exports = Pais;
