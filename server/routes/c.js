import { Router } from "express"
import runC from "../utils/runC.js"

const router = Router()

router.post("/run-c", async (req, res) => {
    const { code } = req.body

    if (!code || typeof code !== "string" || code.length > 10000) {
        return res.status(400).json({
            output: "Invalide or too large code input"
        })
    }

    try {
        const result = await runC(code)
        res.json( result )
    } catch (err) {
        res.status(500).json({
            output: "Server error:\n" + err.message
        })
    }
})

export default router
