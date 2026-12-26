export async function fetchApiData<T>(
    endpoint: string,
    validator: (data: unknown) => data is T
): Promise<T> {

    const response = await fetch(endpoint);

    if(!response.ok){
        throw new Error(`HTTP Error; Safe execution halted with status ${response.status}`);
    }

    const data: unknown = await response.json();

    if(!validator(data)){
        throw new Error("Invlaid API response struture");
    }

    return data;
}