export interface FeedBack {
    name: string;
    email: string;
    message: string;
}

export interface ApiError{
    error: {
        code: string;
        message: string;
    };
}