"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValidationError = void 0;
exports.validateFeedBack = validateFeedBack;
class ValidationError extends Error {
    code;
    constructor(code, message) {
        super(message);
        this.code = code;
        this.name = "ValidatorError";
    }
}
exports.ValidationError = ValidationError;
function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
function validateFeedBack(data) {
    if (!isRecord(data)) {
        throw new ValidationError("INVALID_INPUT", "JSON error shape....");
    }
    const { name, email, message } = data;
    if (typeof name !== "string" ||
        typeof email !== "string" ||
        typeof message !== "string") {
        throw new ValidationError("INVLAID_INPUT", "All fields must be in string form");
    }
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();
    if (cleanName.length < 1 || cleanName.length > 100) {
        throw new ValidationError("INVALID_INPUT", "The name must be between 1 and 100");
    }
    const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // used regex for syntax xheck
    //console.log(emailFormat.test("sarah@gmail.com"));
    console.log(email);
    console.log(cleanEmail);
    console.log(typeof cleanEmail);
    console.log(emailFormat.test(cleanEmail));
    if (cleanEmail.length > 250 || !emailFormat.test(cleanEmail)) {
        throw new ValidationError("INVALID_INPUT", "Provide a valid email address");
    }
    if (cleanMessage.length < 10 || cleanMessage.length > 1000) {
        throw new ValidationError("INVALID_INPUT", "The message must atleat contain 10 characters and atmost 1000");
    }
    return {
        name: cleanName,
        email: cleanEmail,
        message: cleanMessage
    };
}
