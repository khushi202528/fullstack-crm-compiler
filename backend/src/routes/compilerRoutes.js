const express = require("express");
const {
    compile,
    evaluate
} = require("../controllers/compilerController");

const router = express.Router();

router.post("/compile", compile);
router.get("/evaluate", evaluate);

module.exports = router;
