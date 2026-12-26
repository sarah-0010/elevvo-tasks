"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const dataEngine_1 = require("./dataEngine");
function getSuccessfulData(result, apiName) {
    if (result.status === "fulfilled") {
        console.log(`${apiName} API: Successfully loaded data.`);
        return result.value;
    }
    else {
        console.log(`${apiName} API failed:`, result.reason instanceof Error ? result.reason.message : "Unknown Panic");
        return [];
    }
}
async function main() {
    console.log("Task 2: Fault-Tolerant Async Data Engine is running");
    const results = await Promise.allSettled([
        (0, dataEngine_1.fetchAndProcessUsers)(),
        (0, dataEngine_1.fetchAndProcessPosts)(),
        (0, dataEngine_1.fetchAndProcessComments)()
    ]);
    const users = getSuccessfulData(results[0], "Users");
    const posts = getSuccessfulData(results[1], "Posts");
    const comments = getSuccessfulData(results[2], "Comments");
    console.log("_____SYSTEM MONITOR REPORT_____");
    console.log("Successfully processed users:", users.length);
    console.log("Successfully processed posts:", posts.length);
    console.log("Successfully processed comments:", comments.length);
    console.log("_____SAMPLE USER DATA_____");
    console.dir(users.slice(0, 2));
    console.log("_____SAMPLE POST DATA_____");
    console.dir(posts.slice(0, 2));
    console.log("_____SAMPLE COMMENTS DATA_____");
    console.dir(comments.slice(0, 2));
    console.log("_____SYSTEM MONITORING COMPLETED.");
}
main().catch((error) => {
    console.error("Unexpected system error:", error);
});
