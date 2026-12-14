import axios from "axios";
// Q-Find is a public consultation application: browser requests do not trigger
// Keycloak and do not attach identity tokens.
const apiClient = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL });

export default apiClient;
