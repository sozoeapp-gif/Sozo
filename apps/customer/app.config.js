const fs = require("node:fs");
const path = require("node:path");

module.exports = ({ config }) => {
  if (fs.existsSync(path.join(__dirname, "google-services.json"))) {
    config.android.googleServicesFile = "./google-services.json";
    const { project_info, client } = require("./google-services.json");
    const registration = client.find(
      (entry) =>
        entry.client_info.android_client_info.package_name ===
        config.android.package,
    );
    if (!registration || project_info.project_id !== "sozo-dev-a6125")
      throw new Error(
        "Expected the Sozo-Dev Android registration for " +
          config.android.package,
      );
    config.extra = {
      ...config.extra,
      firebase: {
        projectId: project_info.project_id,
        authDomain: project_info.project_id + ".firebaseapp.com",
        appId: "1:378368556706:web:03a0f042e95b650798e1fb",
        apiKey: registration.api_key[0]?.current_key,
        webClientId: registration.oauth_client.find(
          (entry) => entry.client_type === 3,
        )?.client_id,
      },
    };
  }
  return config;
};
