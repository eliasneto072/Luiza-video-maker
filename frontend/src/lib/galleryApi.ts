import axios, { InternalAxiosRequestConfig } from 'axios';

/**
 * Cliente HTTP dedicado à galeria do cliente.
 *
 * A galeria usa um token de acesso próprio (emitido ao desbloquear com a
 * senha), com escopo diferente do token de admin. Por isso tem uma
 * instância separada — o token vive apenas em memória durante a sessão,
 * não é persistido, e é enviado só nas rotas da galeria.
 */
export const galleryApi = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

let galleryToken: string | null = null;

/** Define o token de acesso da galeria (após o desbloqueio). */
export function setGalleryToken(token: string | null) {
  galleryToken = token;
}

// Anexa o token da galeria às requisições, quando presente.
galleryApi.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (galleryToken) {
    config.headers.Authorization = `Bearer ${galleryToken}`;
  }
  return config;
});
