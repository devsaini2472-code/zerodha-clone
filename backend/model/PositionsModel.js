const {model} = require("mongoose");

const {PositionsSchema} = require('../schemas/PositionsSchema');

cont PositionsModel = new model("position ", PoitionsSchema);

module.exports = {PositionsModel};