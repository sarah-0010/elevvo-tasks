"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchAndProcessUsers = fetchAndProcessUsers;
exports.fetchAndProcessPosts = fetchAndProcessPosts;
exports.fetchAndProcessComments = fetchAndProcessComments;
const api_1 = require("./api");
const USERS_API = "https://jsonplaceholder.typicode.com/users";
const POSTS_API = "https://jsonplaceholder.typicode.com/posts";
const COMMENTS_API = "https://jsonplaceholder.typicode.com/comments";
function isRecord(value) {
    return typeof value === "object" && value !== null;
}
function isUsers(data) {
    return Array.isArray(data) && data.every((user) => isRecord(user) &&
        typeof user.id === "number" &&
        typeof user.name === "string" &&
        typeof user.email === "string" &&
        isRecord(user.address) &&
        typeof user.address.city === "string" &&
        typeof user.address.street === "string");
}
function isPosts(data) {
    return Array.isArray(data) && data.every((post) => isRecord(post) &&
        typeof post.userId === "number" &&
        typeof post.id === "number" &&
        typeof post.title === "string" &&
        typeof post.body === "string");
}
function isComments(data) {
    return Array.isArray(data) && data.every((comment) => isRecord(comment) &&
        typeof comment.postId === "number" &&
        typeof comment.id === "number" &&
        typeof comment.name === "string" &&
        typeof comment.email === "string" &&
        typeof comment.body === "string");
}
async function fetchAndProcessUsers() {
    const rawData = await (0, api_1.fetchApiData)(USERS_API, isUsers);
    return rawData.map((user) => ({
        userId: user.id,
        fullName: user.name.length,
        corporateEmail: user.email.toLowerCase(),
        location: `${user.address.city}, ${user.address.street}`
    }));
}
async function fetchAndProcessPosts() {
    const rawData = await (0, api_1.fetchApiData)(POSTS_API, isPosts);
    return rawData.map((post) => ({
        postId: post.id,
        title: post.title,
        content: post.body
    }));
}
async function fetchAndProcessComments() {
    const rawData = await (0, api_1.fetchApiData)(COMMENTS_API, isComments);
    return rawData.map((comment) => ({
        commentId: comment.id,
        postId: comment.postId,
        name: comment.name,
        email: comment.email.toLowerCase(),
        message: comment.body
    }));
}
