import { useState, ChangeEvent } from 'react';

/**
 * Hook auxiliar para o fluxo de recorte de capa.
 *
 * Encapsula a lógica comum a todos os formulários que usam o
 * ImageCropper: ao escolher um arquivo, guarda a imagem original e abre o
 * editor; ao confirmar o recorte, guarda o arquivo final e uma prévia.
 *
 * Uso típico:
 *   const cropper = useCoverCropper();
 *   <input type="file" onChange={cropper.onSelectFile} />
 *   {cropper.editing && (
 *     <ImageCropper
 *       imageSrc={cropper.editing.src}
 *       aspect={1}
 *       fileName={cropper.editing.name}
 *       onCancel={cropper.cancel}
 *       onConfirm={cropper.confirm}
 *     />
 *   )}
 *   // no submit, enviar cropper.file (o arquivo já recortado)
 */
export function useCoverCropper() {
  // Imagem em edição (URL temporária + nome), ou null quando o editor está fechado.
  const [editing, setEditing] = useState<{ src: string; name: string } | null>(null);
  // Arquivo final já recortado, pronto para upload.
  const [file, setFile] = useState<File | null>(null);
  // Prévia (object URL) do recorte, para exibir no formulário.
  const [preview, setPreview] = useState<string | null>(null);

  /** Chamado quando a pessoa escolhe um arquivo no input. */
  function onSelectFile(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    const src = URL.createObjectURL(selected);
    setEditing({ src, name: selected.name });
    // Permite escolher o mesmo arquivo de novo depois.
    e.target.value = '';
  }

  /** Fecha o editor sem aplicar. */
  function cancel() {
    if (editing) URL.revokeObjectURL(editing.src);
    setEditing(null);
  }

  /** Recebe o arquivo recortado do ImageCropper e o guarda. */
  function confirm(cropped: File) {
    if (editing) URL.revokeObjectURL(editing.src);
    if (preview) URL.revokeObjectURL(preview);
    setFile(cropped);
    setPreview(URL.createObjectURL(cropped));
    setEditing(null);
  }

  /** Limpa tudo (por exemplo, ao fechar o formulário). */
  function reset() {
    if (editing) URL.revokeObjectURL(editing.src);
    if (preview) URL.revokeObjectURL(preview);
    setEditing(null);
    setFile(null);
    setPreview(null);
  }

  return { editing, file, preview, onSelectFile, cancel, confirm, reset };
}
