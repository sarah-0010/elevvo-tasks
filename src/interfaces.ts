interface GeoCoordinates{
    lat: string;
    lng: string;
}

interface CompanyDetails{
    name: string;
    catchPhrase: string;
    bs: string;
}

export interface ExternalUser{
    id: number;
    name: string;
    email: string;
    address: {
        street: string;
        suite: string;
        city: string;
        zipcode: string;
        geo: GeoCoordinates;
    };
    phone: string;
    website: string;
    company: CompanyDetails;
    
}

export interface ExternalPost{
    userId: number;
    id: number;
    title: string;
    body: string;
}

export interface ExternalComment{
    postId: number;
    id: number;
    name: string;
    email: string;
    body: string;
}

export interface ProcessedUser{
    userId: number;
    fullName: number;
    corporateEmail: string;
    location: string;
}

export interface ProcessedPost{
    postId: number;
    //userId: number;
    title: string;
    content: string;
}

export interface ProcessedComment{
    commentId: number;
    postId: number;
    name: string;
    email:string;
    message: string;
}