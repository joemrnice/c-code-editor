import fs from "fs"
import path from "path"
import { exec } from "child_process"
import { fileURLToPath } from "url"
import { dirname } from "path"

// Required for __dirname in ESM
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const runC = (code) => {
  return new Promise((resolve, reject) => {
    // 1. Prepare temp directory
    const tempDir = path.join(__dirname, "..", "temp");
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir)
    }

    // 2. Paths for source and executable
    const srcPath = path.join(tempDir, "main.c");
    const exePath = path.join(tempDir, process.platform === "win32" ? "main.exe" : "main")
    
    // 3. Write user code
    fs.writeFileSync(srcPath, code);

    // 4. Compile with gcc
    const compileCommand = `gcc "${srcPath}" -o "${exePath}"`

    // Run command
    const runCommand = process.platform ===
      "win32" ? `"${exePath}"` : `"${exePath}"`
    
    exec(compileCommand, (compileErr, _, compileStderr) => {
      // 5. Handle compilation errors
      if (compileErr || compileStderr) {
        cleanup()
        return resolve({
          output:
            "Compilation Error:\n" +
            (compileErr?.message || compileStderr).trim(),
        })
      }

      exec(runCommand, { timeout: 5000 }, (runErr, stdout, stderr) => {
        cleanup()
        // 6. Handle runtime errors
        if (runErr || stderr) {
          return resolve({
            output:
              "Runtime Error:\n" + (runErr?.message || stderr).trim(),
          })
        }

        // 7. Return output
        resolve({ output: stdout.trim() })
      })
    })

    // 8. Cleanup temp files
    const cleanup = () => {
      try {
        if (fs.existsSync(srcPath)) fs.unlinkSync(srcPath)
        if (fs.existsSync(exePath)) fs.unlinkSync(exePath)
      } catch (e) {
        console.error("Cleanup error:", e.message)
      }
    }
  })
}

    // 9. Handle errors
    process.on("uncaughtException", (err) => {
      cleanup()
      reject(new Error("Uncaught Exception: " + err.message))
    })

export default runC