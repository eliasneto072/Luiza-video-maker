import { useState, useCallback, ChangeEvent } from 'react';
import Cropper from 'react-easy-crop';
import type { Area, Point } from 'react-easy-crop';

/**
 * Editor de recorte de imagem (Nível 1: recorte + zoom + posicionamento).
 *
 * Aparece quando a Luiza escolhe uma imagem de capa. Ela arrasta a foto e
 * dá zoom para escolher exatamente a parte que aparece, na proporção da
 * seção (quadrada no Instagram, 16:10 nos trabalhos). O recorte é feito no
 * próprio navegador via canvas, então o backend recebe a imagem já pronta.
 *
 * Props:
 *   imageSrc  URL (object URL) da imagem original escolhida
 *   aspect    proporção do recorte (ex.: 1 = quadrado, 16/10 = retangular)
 *   fileName  nome do arquivo final gerado
 *   onCancel  fecha sem aplicar
 *   onConfirm recebe o arquivo (File) já recortado, pronto para upload
 */
export default function ImageCropper({
  imageSrc,
  aspect,
  fileName,
  onCancel,
  onConfirm,
}: {
  imageSrc: string;
  aspect: number;
  fileName: string;
  onCancel: () => void;
  onConfirm: (file: File) => void;
}) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [processing, setProcessing] = useState(false);

  const onCropComplete = useCallback((_area: Area, areaPixels: Area) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  async function handleConfirm() {
    if (!croppedAreaPixels) return;
    setProcessing(true);
    try {
      const file = await getCroppedImage(imageSrc, croppedAreaPixels, fileName);
      onConfirm(file);
    } catch {
      alert('Não foi possível recortar a imagem. Tente novamente.');
      setProcessing(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-ink-deep/80 z-[60] flex items-center justify-center p-4">
      <div className="bg-paper rounded-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[92vh]">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-ink/8">
          <h3 className="font-serif text-ink text-lg">Ajustar imagem</h3>
          <button
            onClick={onCancel}
            className="text-ink-soft hover:text-ink w-8 h-8 flex items-center justify-center rounded-full hover:bg-ink/5"
          >
            ×
          </button>
        </div>

        {/* Área de recorte */}
        <div className="relative bg-ink-deep" style={{ height: 360 }}>
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
            showGrid={true}
          />
        </div>

        {/* Controles */}
        <div className="px-6 py-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className="text-ink-soft text-xs uppercase tracking-wide shrink-0">Zoom</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setZoom(Number(e.target.value))}
              className="w-full accent-amber"
            />
          </div>
          <p className="text-ink-soft/70 text-xs text-center">
            Arraste a imagem para posicionar · use o zoom para aproximar
          </p>

          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 border border-ink/15 text-ink-soft rounded-full py-3 hover:bg-ink/5 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleConfirm}
              disabled={processing}
              className="flex-1 bg-amber text-ink-deep font-medium rounded-full py-3 hover:bg-amber-light transition-colors disabled:opacity-60"
            >
              {processing ? 'Aplicando…' : 'Aplicar recorte'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Recorta a imagem no navegador usando canvas e devolve um File (JPEG).
 *
 * Carrega a imagem original, desenha no canvas apenas a área selecionada
 * (em pixels reais) e exporta como Blob → File, pronto para envio.
 */
async function getCroppedImage(
  src: string,
  crop: Area,
  fileName: string,
): Promise<File> {
  const image = await loadImage(src);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas indisponível.');

  canvas.width = crop.width;
  canvas.height = crop.height;

  ctx.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    crop.width,
    crop.height,
  );

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.92),
  );
  if (!blob) throw new Error('Falha ao gerar a imagem.');

  // Garante extensão .jpg no nome final.
  const baseName = fileName.replace(/\.[^.]+$/, '');
  return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' });
}

/** Carrega uma imagem a partir de uma URL e resolve quando pronta. */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.addEventListener('load', () => resolve(img));
    img.addEventListener('error', reject);
    img.src = src;
  });
}
