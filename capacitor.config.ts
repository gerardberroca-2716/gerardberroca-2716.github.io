import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.helixcore.gtall6",
  appName: "GTAll6",
  webDir: "out",
  backgroundColor: "#07040f",
  android: { allowMixedContent: false },
  ios: { contentInset: "automatic" },
};

export default config;
