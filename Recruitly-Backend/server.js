require("dotenv").config();

const app = require("./src/app");
require("./db");

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});