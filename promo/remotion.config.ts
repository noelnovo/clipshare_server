import path from "node:path"
import { Config } from "@remotion/cli/config"

// The drawings come from the website, so both must use the same React.
Config.overrideWebpackConfig((c) => ({ ...c, resolve: { ...c.resolve, modules: [path.resolve("node_modules"), "node_modules"] } }))
Config.setCodec("h264")
Config.setCrf(17)
Config.setVideoImageFormat("png")
