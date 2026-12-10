import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Introdex",
    short_name: "Introdex",
    description: "Your people, remembered.",
    start_url: "/app",
    display: "standalone",
    background_color: "#14305a",
    theme_color: "#14305a",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
