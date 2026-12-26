import { fetchApiData } from "./api";
import { ExternalUser, ExternalPost, ExternalComment, ProcessedUser, ProcessedPost, ProcessedComment } from "./interfaces";

const USERS_API = "https://jsonplaceholder.typicode.com/users";
const POSTS_API = "https://jsonplaceholder.typicode.com/posts";
const COMMENTS_API = "https://jsonplaceholder.typicode.com/comments";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value ==="object" && value !== null;
}

function isUsers(data: unknown): data is ExternalUser[] {
    return Array.isArray(data) && data.every((user) => 
        isRecord(user) &&
        typeof user.id === "number" &&
        typeof user.name === "string" &&
        typeof user.email === "string" &&
        isRecord(user.address) &&
        typeof user.address.city === "string" &&
        typeof user.address.street ==="string"
    );
}

function isPosts(data: unknown): data is ExternalPost[] {
    return Array.isArray(data) && data.every((post) => 
        isRecord(post) &&
        typeof post.userId === "number" &&
        typeof post.id === "number" &&
        typeof post.title === "string" &&
        typeof post.body ==="string"
    );
}

function isComments(data: unknown): data is ExternalComment[] {
    return Array.isArray(data) && data.every((comment) => 
        isRecord(comment) &&
        typeof comment.postId === "number" &&
        typeof comment.id === "number" &&
        typeof comment.name === "string" &&
        typeof comment.email === "string" &&
        typeof comment.body === "string"
    );
}

export async function fetchAndProcessUsers(): Promise<ProcessedUser[]> {
    const rawData = await fetchApiData(
        USERS_API,
        isUsers
    );
    return rawData.map((user: ExternalUser): ProcessedUser => ({
        userId: user.id,
        fullName: user.name.length,
        corporateEmail: user.email.toLowerCase(),
        location: `${user.address.city}, ${user.address.street}`
    }));
}

export async function fetchAndProcessPosts(): Promise<ProcessedPost[]> {
    const rawData = await fetchApiData(
        POSTS_API,
        isPosts
    );

    return rawData.map((post: ExternalPost): ProcessedPost => ({
        postId: post.id,
        title: post.title,
        content: post.body
    }));
}

export async function fetchAndProcessComments(): Promise<ProcessedComment[]> {
    const rawData = await fetchApiData(
        COMMENTS_API,
        isComments
    );

    return rawData.map((comment: ExternalComment): ProcessedComment => ({
        commentId: comment.id,
        postId: comment.postId,
        name: comment.name,
        email: comment.email.toLowerCase(),
        message: comment.body
    }));
}