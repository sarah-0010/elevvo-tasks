import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { ValidationError, validateFeedBack } from "./validation";
import { ApiError } from "./interface";

const PORT = 3000;
const BODY_LIMIT = 10 * 1024;

const ROUTE = "/api/feedback";

function sendJson(
    res: ServerResponse,
    statusCode: number,
    data: object
): void{
    res.writeHead(statusCode, {
        "Content-Type": "application/json; charset=utf-8"
    });
    res.end(JSON.stringify(data));
}

function sendError(
    res:ServerResponse,
    statusCode: number,
    code: string,
    message: string
): void {
    const errorResponse: ApiError = {
        error: {
            code,
            message
        }
    };
    sendJson(res, statusCode, errorResponse);
}

class PayloadTooLargeError extends Error {}

async function readRequestBody(
    req: IncomingMessage
): Promise<string> {

    return new Promise((resolve, reject) => {
        let body = "";
        let size = 0;
        let settled = false;
        const encoder = new TextEncoder();
        const decoder = new TextDecoder();

        req.on("data",(chunk: Uint8Array | string) => {

            if(settled){
                return;
            }
            const bytes = typeof chunk === "string" ? encoder.encode(chunk) : chunk;

            size += bytes.byteLength;

            if(size > BODY_LIMIT){
                settled = true; 
                reject(new PayloadTooLargeError());
                req.resume();
                return;
            }

            body += typeof chunk === "string" ? chunk : decoder.decode(bytes, { stream: true });
        });

        req.on("end", () => {
            if(!settled){
                settled = true;
                body += decoder.decode();
                resolve(body);
            }
        });

        req.on("error", (error:Error) => {
            if(!settled){
                settled = true;
                reject(error);
            }
        });

        req.on("aborted",() => {
            if(!settled){
                settled = true;
                reject(new Error("Request was aborted"));
            }
        });
    });
}

async function handleRequest(
    req: IncomingMessage,
    res: ServerResponse
): Promise<void> {
    
    if(req.url !== ROUTE){
        sendError(
            res,
            404,
            "NOT_FOUND",
            "The requested route was not found"
        );
        return;
    }

    if(req.method !== "POST"){
        res.setHeader("Allow","POST");
        
        sendError(
            res,
            405, 
            "METHOD_NOT_ALLOWED",
            "Only POST Requests are allowed "
        );
        return;
    }

    const contentType = req.headers['content-type'];

    if(
        !contentType ||
        !/^application\/json(?:\s*;|$)/i.test(contentType)
    ){
        sendError(
            res,
            415,
            "UNSUPPORTED_MEDIA_TYPE",
            "Content-Type must be application/json"
        );
        return;
    }

    try{
        const body = await readRequestBody(req);

        let parsedData: unknown;
        
        try{
            parsedData = JSON.parse(body);
        }
        catch{
            sendError(
                res,
                400,
                "MALDORMED_JSON",
                "Request body contains invalid JSON"
            );
            return;
        }

        const feedback = validateFeedBack(parsedData);

        sendJson(res, 201, {
            message: "FeedBack submitted successfully",
            data: feedback
        });
    }
    catch(error: unknown){

        if(error instanceof PayloadTooLargeError){
            sendError(
                res,
                413,
                "PAYLOAD_TOO_LARGE",
                "Request body  must not exceed 10kb"
            );
            return;
        }

        if(error instanceof ValidationError){
            sendError(
                res,
                400,
                error.code,
                error.message
            );
            return;
        }

        console.error("Internal server error:", error);
        sendError(
            res,
            500,
            "INTERNAL_SERVER_ERROR",
            "An unexpected server error occurred"
        );
    }
}


const server = createServer((req: IncomingMessage, res: ServerResponse) => {

    void handleRequest(req,res).catch((error: unknown) => {
        console.error("unexpected request handler failure:", error);

        if(!res.headersSent && !res.destroyed){
            sendError(
                res,
                500,
                "INTERNAL_SERVER_ERROR",
                "An unexpected server error occurred"
            );
        }
    });
});

server.listen(PORT,() => {
    console.log(`server is running on port ${PORT}`);
});