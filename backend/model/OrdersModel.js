const {model} = require("mongoose");

const {OrdersSchema} = require('../schemas/PositionsSchema');

cont OrdersModel = new model("order", OrdersModel);

module.exports = {OrdersModel};