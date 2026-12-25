const fs = require("node:fs");
const path = require("node:path");

module.exports = ({ config }) => {
  if (fs.existsSync(path.join(__dirname, "google-services.json"))) {
    config.android.googleServicesFile = "./google-services.json";
  }
  return config;
};
