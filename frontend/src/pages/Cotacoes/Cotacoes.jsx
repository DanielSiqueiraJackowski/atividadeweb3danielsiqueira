
import { useEffect, useState } from 'react';
import {
  RefreshCw,
  Save,
  History,
  DollarSign
} from 'lucide-react';

import {
  consultarCotacoes,
  salvarCotacoes,
  listarHistorico
} from '../../services/cotacaoService';

const formatarValor = (valor) => {
  const numero = Number(valor);

  if (!Number.isFinite(numero)) return '—';

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 4,
    maximumFractionDigits: 4
  }).format(numero);
};

const formatarData = (data) => {
  if (!data) return '—';

  const valor = new Date(data);

  if (Number.isNaN(valor.getTime())) return '—';

  return valor.toLocaleString('pt-BR');
};

const mensagemErro = (erro) => {
  return (
    erro.response?.data?.err ||
    erro.response?.data?.error ||
    erro.message ||
    'Erro inesperado'
  );
};

function Cotacoes() {
  const [cotacoes, setCotacoes] = useState([]);
  const [historico, setHistorico] = useState([]);

  const [carregando, setCarregando] = useState(true);
  const [consultando, setConsultando] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  useEffect(() => {
    let ativo = true;

    const carregarPagina = async () => {
      try {
        const [atuais, registros] = await Promise.all([
          consultarCotacoes(),
          listarHistorico()
        ]);

        if (ativo) {
          setCotacoes(atuais);
          setHistorico(registros);
        }
      } catch (error) {
        if (ativo) setErro(mensagemErro(error));
      } finally {
        if (ativo) setCarregando(false);
      }
    };

    carregarPagina();

    return () => {
      ativo = false;
    };
  }, []);

  const handleConsultar = async () => {
    setConsultando(true);
    setErro('');
    setSucesso('');

    try {
      const dados = await consultarCotacoes();
      setCotacoes(dados);
      setSucesso('Cotações atualizadas pela AwesomeAPI!');
    } catch (error) {
      setErro(mensagemErro(error));
    } finally {
      setConsultando(false);
    }
  };

  const handleSalvar = async () => {
    setSalvando(true);
    setErro('');
    setSucesso('');

    try {
      const dados = await salvarCotacoes();
      setCotacoes(dados);
      setSucesso('Cotações salvas com sucesso no MySQL!');

      try {
        const registros = await listarHistorico();
        setHistorico(registros);
      } catch (error) {
        setErro(
          'Dados salvos, mas não foi possível atualizar o histórico: ' +
          mensagemErro(error)
        );
      }
    } catch (error) {
      setErro(mensagemErro(error));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div style={styles.container}>

      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Cotações de Moedas</h1>
          <p style={styles.subtitle}>
            Integração com AwesomeAPI e MySQL
          </p>
        </div>

        <div style={styles.actions}>
          <button
            style={styles.buttonSecondary}
            onClick={handleConsultar}
            disabled={consultando || salvando}
          >
            <RefreshCw size={17} />
            {consultando ? 'Consultando...' : 'Atualizar'}
          </button>

          <button
            style={styles.buttonPrimary}
            onClick={handleSalvar}
            disabled={salvando || consultando}
          >
            <Save size={17} />
            {salvando ? 'Salvando...' : 'Salvar cotações'}
          </button>
        </div>
      </div>

      {erro && (
        <div style={styles.error} role="alert">
          {erro}
        </div>
      )}

      {sucesso && (
        <div style={styles.success} role="status">
          {sucesso}
        </div>
      )}

      {carregando ? (
        <p style={styles.subtitle}>Carregando cotações...</p>
      ) : (
        <>
          <div style={styles.grid}>
            {cotacoes.map((moeda) => (
              <div key={moeda.codigo} style={styles.card}>

                <div style={styles.cardHeader}>
                  <div style={styles.iconBox}>
                    <DollarSign size={22} />
                  </div>
                  <span style={styles.badge}>
                    {moeda.codigo}/BRL
                  </span>
                </div>

                <h2 style={styles.currencyTitle}>
                  {moeda.codigo === 'USD'
                    ? 'Dólar Americano'
                    : moeda.codigo === 'EUR'
                      ? 'Euro'
                      : moeda.nome}
                </h2>

                <div style={styles.priceLabel}>
                  Valor de compra
                </div>
                <div style={styles.price}>
                  {formatarValor(moeda.compra)}
                </div>

                <div style={styles.priceLabel}>
                  Valor de venda
                </div>
                <div style={styles.salePrice}>
                  {formatarValor(moeda.venda)}
                </div>

                <p style={styles.date}>
                  Atualizado em: {formatarData(moeda.dataCotacao)}
                </p>
              </div>
            ))}
          </div>

          {cotacoes.length === 0 && !erro && (
            <p style={styles.subtitle}>
              Nenhuma cotação disponível no momento.
            </p>
          )}

          <div style={styles.historyCard}>
            <div style={styles.historyHeader}>
              <History size={22} color="var(--primary-color)" />
              <h2 style={styles.historyTitle}>
                Histórico de Cotações
              </h2>
            </div>

            <p style={styles.subtitle}>
              Últimos registros armazenados no MySQL
            </p>

            <div style={styles.tableContainer}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>ID</th>
                    <th style={styles.th}>Moeda</th>
                    <th style={styles.th}>Compra</th>
                    <th style={styles.th}>Venda</th>
                    <th style={styles.th}>Data</th>
                  </tr>
                </thead>
                <tbody>
                  {historico.map((item) => (
                    <tr key={item.id}>
                      <td style={styles.td}>#{item.id}</td>
                      <td style={styles.td}>{item.codigo}</td>
                      <td style={styles.td}>
                        {formatarValor(item.compra)}
                      </td>
                      <td style={styles.td}>
                        {formatarValor(item.venda)}
                      </td>
                      <td style={styles.td}>
                        {formatarData(item.dataCotacao)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {historico.length === 0 && (
                <p style={styles.empty}>
                  Nenhum registro salvo ainda.
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    width: '100%',
    maxWidth: '1200px',
    margin: '0 auto'
  },

  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
    marginBottom: '28px'
  },

  title: {
    fontSize: '1.8rem',
    color: 'var(--text-primary)',
    margin: 0
  },

  subtitle: {
    color: 'var(--text-secondary)',
    fontSize: '0.9rem'
  },

  actions: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap'
  },

  buttonPrimary: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    padding: '11px 16px',
    border: 'none',
    borderRadius: '8px',
    color: '#fff',
    background: '#2387ef',
    cursor: 'pointer'
  },

  buttonSecondary: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    padding: '11px 16px',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    background: 'var(--card-bg)',
    color: 'var(--text-primary)',
    cursor: 'pointer'
  },

  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '20px',
    marginBottom: '28px'
  },

  card: {
    padding: '24px',
    borderRadius: '14px',
    border: '1px solid var(--border-color)',
    background: 'var(--card-bg)',
    boxShadow: 'var(--shadow)'
  },

  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },

  iconBox: {
    background: 'var(--badge-bg)',
    color: 'var(--primary-color)',
    padding: '10px',
    borderRadius: '10px'
  },

  badge: {
    color: 'var(--primary-color)',
    background: 'var(--badge-bg)',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: 600
  },

  currencyTitle: {
    color: 'var(--text-primary)',
    fontSize: '1.2rem',
    marginTop: '22px'
  },

  priceLabel: {
    color: 'var(--text-secondary)',
    fontSize: '0.85rem',
    marginTop: '16px'
  },

  price: {
    color: 'var(--text-primary)',
    fontSize: '2rem',
    fontWeight: 'bold',
    marginTop: '4px'
  },

  salePrice: {
    color: 'var(--primary-color)',
    fontSize: '1.3rem',
    fontWeight: 600
  },

  date: {
    color: 'var(--text-secondary)',
    fontSize: '0.8rem',
    marginTop: '20px'
  },

  historyCard: {
    background: 'var(--card-bg)',
    border: '1px solid var(--border-color)',
    borderRadius: '14px',
    padding: '24px',
    boxShadow: 'var(--shadow)'
  },

  historyHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },

  historyTitle: {
    color: 'var(--text-primary)',
    margin: 0,
    fontSize: '1.3rem'
  },

  tableContainer: {
    overflowX: 'auto',
    marginTop: '22px'
  },

  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left'
  },

  th: {
    color: 'var(--text-secondary)',
    padding: '14px',
    borderBottom: '1px solid var(--border-color)',
    fontSize: '0.85rem'
  },

  td: {
    color: 'var(--text-primary)',
    padding: '14px',
    borderBottom: '1px solid var(--border-color)',
    fontSize: '0.9rem'
  },

  empty: {
    textAlign: 'center',
    color: 'var(--text-secondary)',
    padding: '25px'
  },

  error: {
    padding: '14px',
    color: '#dc3545',
    marginBottom: '16px'
  },

  success: {
    padding: '14px',
    color: '#169b62',
    marginBottom: '16px'
  }
};

export default Cotacoes;
