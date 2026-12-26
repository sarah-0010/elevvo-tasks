import express from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import {fileTypeFromFile} from "file-type";
//import e from "express";

const app = express();

const upload_folder = path.join(process.cwd(), "uploads");

fs.mkdirSync(upload_folder, {recursive: true});

const allowed_types = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "application/pdf": "pdf"
};

const storage = multer.diskStorage({
    destination: function (req, file, cb){
        cb(null, upload_folder)
    },
    filename: function(req, file, cb){
        cb(null, randomUUID() + ".tmp");
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    }
});

function isValidId(id){
    return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/i.test(id);
}

app.post("/api/upload", upload.single("file"), async (req,res) => {
    let tempPath = req.file?.path;

    try{
        if(!req.file){
            return res.status(400).json({
                error: "Please upload one file using the file field"
            });
        }

        const detectedType = await fileTypeFromFile(tempPath);

        if(!detectedType || !allowed_types[detectedType.mime]) {
            await fs.promises.unlink(tempPath);
            tempPath = null;

            return res.status(400).json({
                error: "Only png, jpeg, and pdf files are accepted"
            });
        }
            const fileId = randomUUID();
            const finalPath = path.join(upload_folder, fileId);

            await fs.promises.rename(tempPath, finalPath);
            tempPath = null;

            const stats = await fs.promises.stat(finalPath);

            return res.status(201).json({
                message: "file uploaded successfully",
                fileId: fileId,
                size: stats.size,
                uploadTimeStamp: stats.birthtime.toISOString()
            });

    }
    catch(error){
        if(tempPath){
            await fs.promises.unlink(tempPath).catch(() => {});
        }

        console.error("upload error:", error);

        return res.status(500).json({
            error: "An error occured while storing the file"
        });
    }
});

app.get("/api/files/:id", async(req, res) => {
    try{
        const {id} = req.params;

        if(!isValidId(id)){
            return res.status(400).json({
                error: "Invalid file id"
            });
        }

        const filePath = path.join(upload_folder, id);
        await fs.promises.access(filePath);

        const detectedTye = await fileTypeFromFile(filePath);

        if(!detectedTye || !allowed_types[detectedTye.mime]){
            return res.status(404).json({
                error: "file not found"
            });
        }

        res.setHeader("Content-Type", detectedTye.mime);
        res.setHeader("X-Content-Type-Options", "nosniff");

        return res.sendFile(filePath, (error) => {
            if(error && !res.headersSent){
                res.status(404).json({
                    error: "Unable to retrieve file"
                });
            }
        });
    }
    catch(error) {
        if(error.code === "ENOENT"){
            return res.status(404).json({
                error: "File not found"
            });
        }

        console.error("Retrieval error:", error);

        return res.status(500).json({
            error: "Unable to retrieve file"
        });
    }
});

app.use((error, req, res, next) => {
    if(error instanceof multer.MulterError){
        if(error.code === "LIMIT_FILE_SIZE"){
            return res.status(413).json({
                error: "file exceeds 5mb limit"
            });
        }
        if(error.code === "LIMIT_UNEXPECTED_FILE"){
            return res.status(400).json({
                error: "unexpected file field"
            });
        }

        return res.status(400).json({
            error: "Invalid multipart upload"
        });
    }

    console.error("server error:", error);

    return res.status(500).json({
        error: "internal server error"
    });
});

app.listen(3000, () => {
    console.log('server running at port 3000');
});



