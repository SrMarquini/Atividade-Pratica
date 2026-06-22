// src/pages/ListaNotas.tsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { listarNotas } from '../api/notas';
import { useApi } from '../hooks/useApi';
import { useDebounce } from '../hooks/useDebounce';
import { NotaCartao } from '../components/NotaCartao';
import { EstadoCarregando } from '../components/EstadoCarregando';
import { EstadoErro } from '../components/EstadoErro';

export function ListaNotas() {
  const [busca, setBusca] = useState('');
  const buscaAtrasada = useDebounce(busca, 400);

  // A cada novo termo (após debounce), o useApi dispara uma requisição
  // e CANCELA a anterior automaticamente.
  const { dados: notas, carregando, erro, recarregar } = useApi(
    (sinal) => listarNotas(buscaAtrasada, sinal),
    [buscaAtrasada]
  );

  // ── Atividade 20.4: clicar numa tag preenche o campo de busca ──────────────
  function filtrarPorTag(tag: string) {
    setBusca(tag);
  }

  return (
    <section>
      {/* Barra de busca + botão Nova nota */}
      <div className="d-flex gap-2 mb-3">
        <div className="input-group">
          <input
            type="search"
            id="campo-busca"
            className="form-control"
            placeholder="Buscar notas..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          {/* ── Atividade 20.3: botão ✕ — só aparece quando há texto ── */}
          {busca && (
            <button
              id="btn-limpar-busca"
              className="btn btn-outline-secondary"
              type="button"
              onClick={() => setBusca('')}
              aria-label="Limpar busca"
              title="Limpar busca"
            >
              ✕
            </button>
          )}
        </div>
        <Link to="/nova" className="btn btn-primary text-nowrap">
          + Nova nota
        </Link>
      </div>

      {/* ── Atividade 20.2: contador de notas ─────────────────────────────── */}
      {!carregando && !erro && notas && (
        <p className="text-secondary small mb-3">
          {notas.length === 1 ? '1 nota' : `${notas.length} notas`}
          {busca ? ` para "${buscaAtrasada}"` : ''}
        </p>
      )}

      {carregando && <EstadoCarregando mensagem="Carregando notas..." />}

      {erro && <EstadoErro mensagem={erro} aoTentarDeNovo={recarregar} />}

      {!carregando && !erro && notas && notas.length === 0 && (
        <p className="text-secondary">Nenhuma nota encontrada.</p>
      )}

      {!carregando && !erro && notas && notas.length > 0 && (
        <div className="row g-3">
          {notas.map((n) => (
            <div className="col-12 col-sm-6 col-lg-4" key={n.id}>
              {/* Atividade 20.4: passa callback de clique na tag */}
              <NotaCartao nota={n} aoClicarTag={filtrarPorTag} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
