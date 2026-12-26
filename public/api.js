"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchApiData = fetchApiData;
async function fetchApiData(endpoint, validator) {
    const response = await fetch(endpoint);
    if (!response.ok) {
        throw new Error(`HTTP Error; Safe execution halted with status ${response.status}`);
    }
    const data = await response.json();
    if (!validator(data)) {
        throw new Error("Invlaid API response struture");
    }
    return data;
}
