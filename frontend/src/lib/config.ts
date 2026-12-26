import { browser, dev } from "$app/environment";
import { env } from "$env/dynamic/public";

// em producao a api esta no mesmo endereco do frontend
const DEFAULT_API_URL = browser && !dev ? window.location.origin : "http://localhost:3000";

export const API_URL = env.PUBLIC_API_URL || DEFAULT_API_URL;
