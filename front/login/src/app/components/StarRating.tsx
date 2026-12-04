import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Star, Loader2 } from 'lucide-react';
import { getMediaAvaliacao, getMinhaAvaliacao, postAvaliacao, getToken, mensagemDeErro } from '../services/api';

interface StarRatingProps {
  idCardapio: number;
}

export function StarRating({ idCardapio }: StarRatingProps) {
  const [media, setMedia] = useState<number | null>(null);
  const [total, setTotal] = useState(0);
  const [minhaNota, setMinhaNota] = useState<number | null>(null);
  const [hoverNota, setHoverNota] = useState<number | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro('');

    const token = getToken();
    const pedidos: [Promise<{ media: number | null; total: number }>, Promise<{ nota: number | null }>] = [
      getMediaAvaliacao(idCardapio),
      token ? getMinhaAvaliacao(idCardapio, token) : Promise.resolve({ nota: null }),
    ];

    Promise.all(pedidos)
      .then(([mediaResp, minhaResp]) => {
        if (!ativo) return;
        setMedia(mediaResp.media);
        setTotal(mediaResp.total);
        setMinhaNota(minhaResp.nota);
      })
      .catch(err => { if (ativo) setErro(mensagemDeErro(err)); })
      .finally(() => { if (ativo) setCarregando(false); });

    return () => { ativo = false; };
  }, [idCardapio]);

  const handleAvaliar = async (nota: number) => {
    const token = getToken();
    if (!token || enviando) return;

    setEnviando(true);
    setErro('');
    try {
      await postAvaliacao(idCardapio, nota, token);
      setMinhaNota(nota);
      // Recarrega a média já que a nota pode ter mudado
      const mediaResp = await getMediaAvaliacao(idCardapio);
      setMedia(mediaResp.media);
      setTotal(mediaResp.total);
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setEnviando(false);
    }
  };

  if (carregando) {
    return (
      <div className="flex items-center gap-2 text-gray-400 text-sm">
        <Loader2 className="w-4 h-4 animate-spin" />
        Carregando avaliação...
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-md p-5 mb-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h4 className="font-semibold text-gray-800 mb-1">O que você achou dessa refeição?</h4>
          {media !== null ? (
            <p className="text-sm text-gray-500">
              Média: {media.toFixed(1)} ⭐ ({total} avaliaç{total === 1 ? 'ão' : 'ões'})
            </p>
          ) : (
            <p className="text-sm text-gray-500">Ainda sem avaliações.</p>
          )}
        </div>

        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((estrela) => {
            const preenchida = (hoverNota ?? minhaNota ?? 0) >= estrela;
            return (
              <button
                key={estrela}
                type="button"
                disabled={enviando}
                onClick={() => handleAvaliar(estrela)}
                onMouseEnter={() => setHoverNota(estrela)}
                onMouseLeave={() => setHoverNota(null)}
                className="p-1 disabled:opacity-50"
                aria-label={`Avaliar com ${estrela} estrela${estrela > 1 ? 's' : ''}`}
              >
                <Star className={`w-6 h-6 transition-colors ${preenchida ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
              </button>
            );
          })}
        </div>
      </div>

      {minhaNota && (
        <p className="text-xs text-gray-500 mt-2">Você avaliou com {minhaNota} estrela{minhaNota > 1 ? 's' : ''}.</p>
      )}
      {erro && <p className="text-xs text-red-600 mt-2">{erro}</p>}
    </motion.div>
  );
}
