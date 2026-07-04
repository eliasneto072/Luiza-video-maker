/**
 * Tipos compartilhados do frontend.
 *
 * Espelham as entidades retornadas pela API, dando segurança de tipo às
 * telas do painel.
 */

/** Usuária autenticada (a Luiza). */
export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

/** Status possíveis de uma mensagem de contato. */
export type MessageStatus = 'UNREAD' | 'READ' | 'ARCHIVED';

/** Mensagem enviada pelo formulário do site. */
export interface Message {
  id: string;
  name: string;
  whatsapp: string | null;
  content: string;
  status: MessageStatus;
  createdAt: string;
}

/** Resumo de contagens de mensagens por status. */
export interface MessagesSummary {
  unread: number;
  read: number;
  archived: number;
  total: number;
}

/** Status de uma galeria. */
export type GalleryStatus = 'ACTIVE' | 'EXPIRED' | 'ARCHIVED';

/** Tipo de arquivo em uma galeria. */
export type FileType = 'PHOTO' | 'VIDEO';

/** Arquivo (foto/vídeo) dentro de uma galeria. */
export interface GalleryFile {
  id: string;
  type: FileType;
  fileName: string;
  storageKey: string;
  thumbnailKey: string | null;
  sizeBytes: string; // BigInt serializado como string
  width: number | null;
  height: number | null;
  order: number;
  createdAt: string;
}

/** Galeria de entrega (resumo, usado na listagem). */
export interface Gallery {
  id: string;
  title: string;
  clientName: string;
  slug: string;
  status: GalleryStatus;
  coverImage: string | null;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  _count?: { files: number };
}

/** Galeria com seus arquivos (usado no detalhe). */
export interface GalleryDetail extends Gallery {
  files: GalleryFile[];
}

/** Trabalho em destaque (portfólio). */
export interface Portfolio {
  id: string;
  title: string;
  category: string;
  videoUrl: string | null;
  coverImage: string | null;
  coverUrl: string | null; // URL temporária da capa (gerada pela API)
  order: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Depoimento de cliente. */
export interface Testimonial {
  id: string;
  author: string;
  role: string | null;
  content: string;
  order: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Post do Instagram selecionado para o site. */
export interface InstagramPost {
  id: string;
  postUrl: string;
  caption: string | null;
  coverImage: string;
  coverUrl: string | null; // URL temporária da capa (gerada pela API)
  likes: string | null;
  order: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Envelope padrão de resposta da API. */
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

/* ---------- Galeria pública (visão do cliente) ---------- */

/** Informações básicas exibidas antes de desbloquear. */
export interface GalleryPublicInfo {
  title: string;
  clientName: string;
  expiresAt: string;
  totalFiles: number;
}

/** Arquivo de galeria como o cliente o recebe (com URLs prontas). */
export interface GalleryPublicFile {
  id: string;
  type: FileType;
  fileName: string;
  width: number | null;
  height: number | null;
  order: number;
  url: string;
  thumbnailUrl: string | null;
}

/** Conteúdo da galeria após o desbloqueio. */
export interface GalleryPublicContent {
  title: string;
  clientName: string;
  expiresAt: string;
  files: GalleryPublicFile[];
}
